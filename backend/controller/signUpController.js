// Controller for user Signup page
require('dotenv').config();
const UserModel = require('../models/signUpModel');
const bcrypt = require('bcrypt');
const UserOtpVerificationModel = require('../models/userOtpVerificationModel');
const nodemailer = require('nodemailer');

// Masking Email
const maskEmail = async (email) => {
  const atIndex = email.indexOf('@');
  if (atIndex <= 1) {
    return email; // If the "@" symbol is at index 0 or 1, return the original email as it cannot be masked.
  }
  const emailFront = email.substring(0, atIndex);

  const maskedUsername =
    emailFront.substring(0, 1) +
    '*'.repeat(emailFront.length - 3) +
    emailFront.slice(-2);

  const domain = email.substring(atIndex);

  const result = maskedUsername + domain;

  return result;
};

// OTP Code Hasher
const generateOtp = async (otp_Code) => {
  const hashed_otpCode = await bcrypt.hash(String(otp_Code), 10);
  return hashed_otpCode;
};

// Mail SENDER - Create a transporter with Gmail SMTP settings
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
});



// Function to send an email
const sendEmail = async (to, otp) => {
  console.log("EMAIL_USERNAME:", process.env.EMAIL_USERNAME);
  console.log("EMAIL_PASSWORD:", process.env.EMAIL_PASSWORD);
  try {
    const mailOptions = {
      from: process.env.EMAIL_USERNAME,
      to,
      subject: 'Verify Email ! Library Management System',
      html: `<p>Your OTP Code is <strong>${otp}</strong>. This will expire in 60 seconds!</p>`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.envelope);
  } catch (error) {
    console.error('Error:', error);
  }
};

// Signup function
const postUserSignup = async (req, res) => {
  const { username, email, phone, userType, password } = req.body;

  const alphanumericRegex =
    /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/;

  if (!password.match(alphanumericRegex)) {
    return res.status(400).json({
      success: false,
      message:
        'Password must be alphanumeric and contain at least one special character.',
    });
  }

  const maskedEmail = await maskEmail(email);
  const hashedPassword = await bcrypt.hash(password, 10);
  const otp_Code = Math.floor(Math.random() * 9000 + 1000);
  console.log("\nOTP CODE:", otp_Code);
  const hashed_otpCode = await generateOtp(otp_Code);

  const checkPrevUser = await UserModel.findOne({ email }).select('-password');

  if (!checkPrevUser || checkPrevUser === null) {
    const result = await UserModel.create({
      username,
      email,
      password: hashedPassword,
      phone,
      userType,
    });

    res.cookie('otp-cookie', result.id, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24),
      httpOnly: true,
      sameSite: 'lax',
    });

    await UserOtpVerificationModel.create({
      userId: result.id,
      userEmail: result.email,
      otpCode: hashed_otpCode,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 1000 * 60),
    });

    await sendEmail(email, otp_Code);

    return res.status(200).json({
      success: true,
      message: `Verify Email! OTP Verification code sent to email ${maskedEmail}`,
      ENTER_OTP: true,
    });
  }

  if (checkPrevUser && checkPrevUser.emailVerified == true) {
    return res.status(200).json({
      success: true,
      message: `Account already exists. Please login.`,
      GOTO_LOGIN: true,
    });
  }

  if (checkPrevUser && checkPrevUser.emailVerified == false) {
    res.cookie('otp-cookie', checkPrevUser.id, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24),
      httpOnly: true,
      sameSite: 'lax',
    });

    await UserOtpVerificationModel.findOneAndUpdate(
      { userId: checkPrevUser.id },
      {
        otpCode: hashed_otpCode,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 1000 * 60),
      }
    );

    await sendEmail(email, otp_Code);

    return res.status(200).json({
      success: true,
      message: `Email already exists! Verify Email, OTP Verification code sent to email ${maskedEmail}`,
      ENTER_OTP: true,
    });
  }
};

// Verify Email function
const verifyEmail = async (req, res) => {
  const userInputOtp = req.body.otpCode;
  const userId = req.cookies['otp-cookie'];

  if (!userId || !userInputOtp) {
    return res
      .status(400)
      .json({ success: false, message: `Please enter your OTP Code` });
  }

  const UserOtpData = await UserOtpVerificationModel.findOne({ userId: userId });

  const validateOtp = await bcrypt.compare(userInputOtp, UserOtpData.otpCode);

  if (!validateOtp) {
    return res.status(400).json({ success: false, message: `Invalid Otp Code` });
  }

  if (new Date() > UserOtpData.expiresAt) {
    return res.status(400).json({ success: false, message: `Otp Code Expired` });
  }

  await UserModel.findByIdAndUpdate(userId, { emailVerified: true });

  return res
    .status(200)
    .json({ success: true, message: `Email Verified Successfully` });
};

// Resend OTP function
const resendOtpCode = async (req, res) => {
  const userId = req.cookies['otp-cookie'];
  const getUserData = await UserModel.findById({ _id: userId });

  if (getUserData.emailVerified == true) {
    return res.status(200).json({
      success: true,
      message: `Email already Verified! Go to LOGIN`,
      ENTER_OTP: true,
    });
  }

  const getTokenData = await UserOtpVerificationModel.findOne({ userId });

  if (new Date() < getTokenData.expiresAt) {
    return res.status(200).json({
      success: true,
      message: `OTP Code already sent! Please wait.`,
      ENTER_OTP: true,
    });
  }

  const otp_Code = Math.floor(Math.random() * 9000 + 1000);
  const hashed_otpCode = await generateOtp(otp_Code);

  await UserOtpVerificationModel.findOneAndUpdate(
    { userId: userId },
    {
      otpCode: hashed_otpCode,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 1000 * 60),
    }
  );

  const { email } = getUserData;
  const maskedEmail = await maskEmail(email);

  await sendEmail(email, otp_Code);

  return res.status(200).json({
    success: true,
    message: `OTP Verification code resent to email ${maskedEmail}`,
    ENTER_OTP: true,
  });
};

module.exports = {
  postUserSignup,
  verifyEmail,
  resendOtpCode,
  sendEmail,
  generateOtp,
  maskEmail,
};

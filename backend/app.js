const express = require("express");
const app = express();
require("dotenv").config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("express-async-errors");
global.StatusCodes = require("http-status-codes").StatusCodes;

const { ConnectDatabase } = require("./database/databaseConnector");

// -------------------- CORS (should be BEFORE routes) --------------------
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"], // your frontend origins
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true, // allow cookies / auth headers
  })
);
app.options("*", cors());
// -----------------------------------------------------------------------

// For receiving httpOnly cookies
app.use(cookieParser());

// Parse Form data in JSON Format
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// making uploads folder globally accessible
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// -------------------- ROUTES --------------------
const booksRouter = require("./routes/bookRoutes");
const bookCategoryRouter = require("./routes/bookCategoryRoutes");
const booksRouterLimitSkip = require("./routes/bookRoutesLimitSkip");
const booksRouterRecentBooks = require("./routes/booksRoutesRecentBooks");
const booksRouterFeaturedBooks = require("./routes/booksRoutesFeatured");
const requestBookRouter = require("./routes/requestBooksRoute");
const popularBooksRouter = require("./routes/popularBooksRoutes");
const researchPaperRoutes = require("./routes/researchPaperRoutes");
const userRouter = require("./routes/usersRoute");
const CheckBookReturnRouter = require("./routes/checkBookReturn");
const signUpRouter = require("./routes/signUpRoute");
const loginRouter = require("./routes/loginRoutes");
const logoutRouter = require("./routes/logoutRoute");
const forgotpasswordRouter = require("./routes/forgotpassword");
const filterRouter = require("./routes/filterRoutes");
const adminHomePageInfoRouter = require("./routes/adminHomePageInfoRoute");
const verifyToken = require("./middleware/verifyToken");
const adminAuthorization = require("./middleware/adminAuth");

app.use("/api/v1/signup", signUpRouter);
app.use("/api/v1/login", loginRouter);
app.use("/api/v1/logout", verifyToken, logoutRouter);
app.use("/api/v1/forgotpassword", forgotpasswordRouter);
app.use("/api/v1/filter", filterRouter);
app.use("/api/v1/books", booksRouter);
app.use("/api/v1/book_category", bookCategoryRouter);
app.use("/api/v1/book", booksRouterLimitSkip);
app.use("/api/v1/recentBooks", booksRouterRecentBooks);
app.use("/api/v1/featuredBooks", booksRouterFeaturedBooks);
app.use("/api/v1/requestBooks", verifyToken, requestBookRouter);
app.use("/api/v1/popularBooks", popularBooksRouter);
app.use("/api/v1/users", verifyToken, userRouter);
app.use("/api/v1/checkbookreturn", CheckBookReturnRouter);
app.use(
  "/api/v1/adminHomePageInfo",
  verifyToken,
  adminAuthorization,
  adminHomePageInfoRouter
);
const UpdateUserEmailRouter = require("./routes/updateUserEmailRoute");
app.use(
  "/api/v1/updateUserEmail",
  verifyToken,
  adminAuthorization,
  UpdateUserEmailRouter
);
const SimilarBooksRouter = require("./routes/similarBooksRouter");
app.use("/api/v1/similarBooks", SimilarBooksRouter);
const recommendedBooksRouter = require("./routes/recommendBooksRouter");
app.use("/api/v1/recommendedBooks", verifyToken, recommendedBooksRouter);

// Research paper requests
app.use("/api/v1/research", researchPaperRoutes);

// Recommendation algo test
const { algoTest } = require("./controller/bookRecommendationAlgorithm");
app.get("/api/algotest", algoTest);

// DB query route
const QueryRouter = require("./utils/MongoDbQuery");
app.use("/api/v1/query", QueryRouter);

// -------------------- Error Handlers --------------------
const CustomError = require("./errorHandler/CustomError");
const PageNotFound = require("./errorHandler/PageNotFound");
app.use(CustomError);
app.use(PageNotFound);

// -------------------- Server --------------------
const port = process.env.CONNECTION_PORT || 5000;
const InitiateServer = async () => {
  try {
    await ConnectDatabase(process.env.CONNECTION_URL);
    console.log("Connected to Database Successfully");
    app.listen(port, () =>
      console.log(`server started at port ${port} . . . `)
    );
  } catch (error) {
    console.log("ERROR IN SERVER");
  }
};

InitiateServer();
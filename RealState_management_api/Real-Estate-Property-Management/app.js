
require("dotenv").config();

const express = require("express");
const DBConnect = require("./src/config/dbConnect");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const indexRouter = require("./src/routes/index");

const app = express();
const Port = process.env.PORT || 5000;

DBConnect();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://frontend-real-state-prperty-managem.vercel.app",
  "https://frontend-real-state-prperty-managem-nine.vercel.app",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("Blocked by CORS:", origin);
    return callback(new Error("Not allowed by CORS"));
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
    "x-secret-key",
  ],
};

// CORS must be before routes and other middleware.
app.use(cors(corsOptions));

app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("etag", false);

app.use("/v7/api", (req, res, next) => {
  res.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate"
  );
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});

app.use(indexRouter);

app.listen(Port, () => {
  console.log(`Server is running on port: ${Port}`);
});

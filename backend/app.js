require("./config/loadEnv");

const express = require("express");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const ErrorHandler = require("./middleware/error");
const cors = require("cors");
const path = require("path");
const app = express();
const frontendOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
// Middleware

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(
  cors({
    origin: [frontendOrigin],
    credentials: true,
  })
);

// Serve static files from /uploads via /uploads path
app.use("/uploads", express.static("uploads"));

// Root routes to prevent default Express "Cannot GET" errors in browser
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Multivendor MERN Backend API is running successfully 🚀",
  });
});

app.get("/api/v2", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Multivendor MERN API (v2) 🚀",
  });
});

//for deployment
app.get("/test", (req, res) => {
  res.send("Backend is running 🚀");
});
//Import Routes
const user = require("./controller/user");
const shop = require("./controller/shop");
const product = require("./controller/product");
const event = require("./controller/event");
const coupon = require("./controller/couponcode");
const payment = require("./controller/payment");
const order = require("./controller/order");
const conversation = require("./controller/conversation");
const message = require("./controller/message");
const withdraw = require("./controller/withdraw");

//Mount Routes
app.use("/api/v2/user", user);
app.use("/api/v2/shop", shop);
app.use("/api/v2/product", product);
app.use("/api/v2/event", event);
app.use("/api/v2/coupon", coupon);
app.use("/api/v2/payment", payment);
app.use("/api/v2/order", order);
app.use("/api/v2/conversation", conversation);
app.use("/api/v2/message", message);
app.use("/api/v2/withdraw", withdraw);

// Global Error Handling Middleware
app.use(ErrorHandler);

module.exports = app;

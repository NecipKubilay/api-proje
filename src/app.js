
const express = require("express");

const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

const taskRoutes = require("./routes/taskRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

// Global Middleware
app.use(logger);
app.use(express.json());

// Test Endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TASKFLOW API çalışıyor."
    });
});

// API Routes
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportRoutes);

// 404 Middleware
app.use((req, res, next) => {
    const error = new Error("Endpoint bulunamadı.");
    error.statusCode = 404;

    next(error);
});

// Error Handling Middleware
app.use(errorHandler);

module.exports = app;

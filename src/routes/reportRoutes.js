
const express = require("express");

const {
    getCompletedReport,
    getPendingReport,
    getSummaryReport
} = require("../controllers/reportController");

const router = express.Router();

// Tamamlanan görev raporu
router.get("/completed", getCompletedReport);

// Bekleyen görev raporu
router.get("/pending", getPendingReport);

// Genel sistem özeti
router.get("/summary", getSummaryReport);

module.exports = router;

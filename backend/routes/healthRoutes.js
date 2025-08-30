const express = require("express");
const router = express.Router();
const healthController = require("../controllers/healthController");

// ✅ Comprehensive health analysis (medicines + causes + remedies)
router.post("/analysis", healthController.getHealthAnalysis);

// ✅ Medicine suggestions only
router.post("/medicines", healthController.getMedicineSuggestions);

// ✅ Home remedies only
router.post("/remedies", healthController.getRemedies);

module.exports = router;

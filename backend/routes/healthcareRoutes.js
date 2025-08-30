const express = require("express");
const router = express.Router();
const healthcareController = require("../controllers/healthcareController");

// Find healthcare providers based on symptoms and location
router.post("/healthcare-providers", healthcareController.findHealthcareProviders);

// Reverse geocode lat,lng to address
router.get("/healthcare-providers/geocode", healthcareController.reverseGeocode);

module.exports = router;

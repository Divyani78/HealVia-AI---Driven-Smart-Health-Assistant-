// 🌿 Healvia Backend - server.js

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const app = express();

// ✅ Load environment variables
dotenv.config();

console.log("ℹ️  Authentication disabled. Focus on AI health endpoints only.");

// ✅ CORS Middleware - Allow requests from frontend
app.use(cors({
  origin: "http://localhost:3000", // React frontend URL
  credentials: true
}));

// ✅ Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false })); // for parsing form data

// ✅ Routes
app.use("/api/health", require("./routes/healthRoutes")); // AI health endpoints
app.use("/api", require("./routes/healthcareRoutes")); // Healthcare provider endpoints

// ✅ Test route
app.get("/", (req, res) => {
  res.send("🌿 Healvia API is running... (Authentication disabled)");
});

// ✅ Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "healthy", 
    message: "AI health endpoints are available at /api/health",
    authentication: "disabled" 
  });
});

// ✅ Start server
const PORT = process.env.PORT || 5500;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

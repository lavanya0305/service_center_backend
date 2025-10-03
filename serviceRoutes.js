// backend/routes/serviceRoutes.js
const express = require("express");
const router = express.Router();
const { getServices, addService } = require("../controllers/serviceController");

// GET all services
router.get("/", getServices);

// POST new service
router.post("/", addService);

module.exports = router;

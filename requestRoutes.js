// backend/routes/requestRoutes.js
const express = require("express");
const router = express.Router();
const { getRequests, addRequest } = require("../controllers/requestController");

// GET all requests
router.get("/", getRequests);

// POST new request
router.post("/", addRequest);

module.exports = router;

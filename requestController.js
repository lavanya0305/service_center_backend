// backend/controllers/requestController.js
const Request = require("../models/Request");

// Get all requests
exports.getRequests = async (req, res) => {
  try {
    const requests = await Request.find();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add new request
exports.addRequest = async (req, res) => {
  const { name, email, phone, service } = req.body;

  try {
    const newRequest = new Request({ name, email, phone, service });
    await newRequest.save();
    res.status(201).json(newRequest);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// backend/controllers/serviceController.js
const Service = require("../models/Service");

// Get all services
exports.getServices = async (req, res) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add new service
exports.addService = async (req, res) => {
  const { title, description, price } = req.body;

  try {
    const newService = new Service({ title, description, price });
    await newService.save();
    res.status(201).json(newService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

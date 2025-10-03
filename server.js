const express = require("express");
const bodyParser = require("body-parser");
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors");
const path = require("path");
const multer = require("multer");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ------------------- MULTER SETUP (for document upload) -------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // store files in backend/uploads/
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

// ------------------- MONGODB SETUP -------------------
const url = "mongodb://127.0.0.1:27017";  // Local MongoDB
const dbName = "service_center";

let db;
let frontendPath; // define globally so routes can use it

MongoClient.connect(url, { useUnifiedTopology: true })
  .then(client => {
    console.log("✅ Connected to MongoDB");
    db = client.db(dbName);

    // ------------------- SERVE FRONTEND -------------------
    frontendPath = path.join(__dirname, "../frontend");
    app.use(express.static(frontendPath));

    // Serve request.html
    app.get("/request.html", (req, res) => {
      res.sendFile(path.join(frontendPath, "request.html"));
    });

    // Default route
    app.get("/", (req, res) => {
      res.sendFile(path.join(frontendPath, "request.html"));
    });

    // ------------------- START SERVER -------------------
    const PORT = 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => console.error("❌ MongoDB connection error:", err));

// ------------------- SERVICES -------------------
// Get all services
app.get("/services", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });
  try {
    const services = await db.collection("services").find().toArray();
    res.json(services);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch services" });
  }
});

// ------------------- SERVICE REQUESTS -------------------
// Submit a new request (with document upload, default status = Pending)
app.post("/requests", upload.single("document"), async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });

  try {
    const requestData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      service: req.body.service,
      document: req.file ? req.file.filename : null, // save file name
      status: "Pending",
      createdAt: new Date()
    };

    await db.collection("requests").insertOne(requestData);
    res.json({ message: "Request submitted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save request" });
  }
});

// Get all requests (admin)
app.get("/requests", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });
  try {
    const requests = await db.collection("requests").find().toArray();
    res.json(requests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch requests" });
  }
});

// Update request status (admin)
app.put("/requests/:id", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });
  try {
    const requestId = req.params.id;
    const newStatus = req.body.status;

    await db.collection("requests").updateOne(
      { _id: new ObjectId(requestId) },
      { $set: { status: newStatus } }
    );

    res.json({ message: "Request updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update request" });
  }
});

// Check request status by email
app.get("/request-status/:email", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });
  try {
    const email = req.params.email;
    const requests = await db.collection("requests").find({ email }).toArray();
    res.json(requests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch request status" });
  }
});

// ------------------- ADMIN PAGES -------------------
// Serve admin login page
app.get("/admin", (req, res) => {
  res.sendFile(path.join(frontendPath, "admin_login.html"));
});

// Serve admin dashboard page
app.get("/admin.html", (req, res) => {
  res.sendFile(path.join(frontendPath, "admin.html"));
});

// ------------------- CONTACT -------------------
// Save contact message
app.post("/api/contact", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });

  try {
    const contactData = {
      name: req.body.name,
      email: req.body.email,
      message: req.body.message,
      createdAt: new Date()
    };

    await db.collection("contacts").insertOne(contactData);
    res.json({ message: "Message sent successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// Fetch all contact messages (admin)
app.get("/messages", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });

  try {
    const messages = await db.collection("contacts")
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// ------------------- PAYMENTS -------------------
// Dummy payment route (can be replaced with Razorpay later)
app.post("/pay", async (req, res) => {
  if (!db) return res.status(500).json({ error: "DB not initialized yet" });
  const { serviceId, amount } = req.body;

  try {
    await db.collection("payments").insertOne({
      serviceId,
      amount,
      status: "Success",
      createdAt: new Date()
    });

    res.json({ message: "Payment recorded successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Payment failed" });
  }
});

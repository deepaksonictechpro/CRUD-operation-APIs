require("dotenv").config();
const express = require("express");
const db = require("./models");
const authRoutes = require("./routes/auth.routes");

const app = express();
app.use(express.json());

// Mount routes
app.use("/api/auth", authRoutes);

// 404 fallback
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

// Start server
const PORT = process.env.PORT || 5000;

db.sequelize.authenticate()
  .then(() => console.log("✅ DB connected"))
  .catch(err => console.log("❌ DB connection failed:", err));

// Uncomment this only if you want Sequelize to auto-sync DB
// db.sequelize.sync({ alter: true })
//   .then(() => console.log(`🚀 Server running on port ${PORT}`))
//   .catch(err => console.log("❌ DB sync error"));
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

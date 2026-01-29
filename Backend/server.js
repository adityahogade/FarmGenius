import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Import routes
import featureRoutes from "./routes/features.js";
import authRoutes from "./routes/auth.js";
import connectDB from "./routes/db.js";
import equipmentRoutes from "./routes/equipment.js";

// Configuration
dotenv.config();
connectDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Static folder for uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/features", featureRoutes);
app.use("/api/equipment", equipmentRoutes);

// ✅ Root test endpoint
app.get("/", (req, res) => {
  res.send(" Farmgenis Backend API is running successfully!");
});

// ✅ Start Server
app.listen(port, "0.0.0.0", () => {
  console.log(` Server running at: http://localhost:${port}`);
  console.log(` Accessible on your network: http://YOUR_WIFI_IP_ADDRESS:${port}`);
});

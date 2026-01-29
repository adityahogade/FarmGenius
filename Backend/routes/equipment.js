import express from "express";
import multer from "multer";
import Equipment from "../models/Equipment.js";

const router = express.Router();

// ✅ Multer setup for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// ✅ Add new equipment (with optional image)
router.post("/add", upload.single("image"), async (req, res) => {
  try {
    const { name, rent, contact_no } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    const newEquipment = new Equipment({
      name,
      rent,
      image: imagePath,
      contact_no,
      isBooked: false,
    });

    await newEquipment.save();
    res.status(201).json({ success: true, message: "Equipment added successfully!", data: newEquipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Fetch all equipment
router.get("/list", async (req, res) => {
  try {
    const data = await Equipment.find();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Book equipment
router.put("/book/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { user } = req.body;

    const equipment = await Equipment.findById(id);
    if (!equipment) return res.status(404).json({ message: "Equipment not found" });
    if (equipment.isBooked) return res.status(400).json({ message: "Already booked" });

    equipment.isBooked = true;
    equipment.bookedBy = user;
    await equipment.save();

    res.json({ success: true, message: "Equipment booked successfully", data: equipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;

import express from "express";
import multer from "multer";
import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import path from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";

const router = express.Router();

// Path helpers
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname); // Use a unique filename
  },
});

const upload = multer({ storage });
const GEMINI_API_KEY="AIzaSyDsoJqxKstedG2vdUNNDZnj1ET3LLrR1Wc";
// Gemini setup
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// @route   POST /api/features/detect
// @desc    Detect plant disease from an uploaded image
router.post("/detect", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Image file is required." });
  }
  
  const filePath = req.file.path;
  try {
    const imageData = fs.readFileSync(filePath);

    const prompt = `
      You are an expert plant pathologist. Analyze the uploaded plant leaf image 
      and detect possible diseases. Respond ONLY in pure JSON format, without markdown code blocks or any other text.
      If the image is not a plant or is unclear, respond with: {"error": "Invalid image. Please upload a clear image of a plant leaf."}
      For a valid image, provide disease name, a detailed description, and at least three treatment suggestions (preventive and curative).
      Example:
      { "disease": "Powdery Mildew", "description": "Appears as white, powdery spots on leaves and stems. It thrives in moderate temperatures and high humidity.", "treatment": ["Ensure proper plant spacing for air circulation.", "Apply fungicides specifically for powdery mildew, like potassium bicarbonate.", "Remove and destroy infected plant parts immediately."] }
    `;

    const result = await model.generateContent([
      { inlineData: { mimeType: req.file.mimetype, data: imageData.toString("base64") } },
      { text: prompt },
    ]);
    
    const rawText = result.response.candidates[0].content.parts[0].text;
    console.log("🔍 Gemini raw response:", rawText);

    const cleaned = rawText.replace(/```json/i, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    res.json({ result: parsed });
  } catch (err) {
    console.error(" Server error:", err);
    res.status(500).json({ error: "Detection failed due to a server error." });
  } finally {
    // Cleanup uploaded file
    fs.unlinkSync(filePath);
  }
});

// @route   POST /api/features/yield
// @desc    Predict crop yield by running a Python script
router.post("/yield", (req, res) => {
  try {
    const input = req.body;
    // The script path is now relative to the project root
    const scriptPath = path.join(process.cwd(), "yield", "predict.py");

    const py = spawn("python", [scriptPath]);
    let pyData = "";
    let pyError = "";

    py.stdin.write(JSON.stringify(input));
    py.stdin.end();

    py.stdout.on("data", (chunk) => {
      pyData += chunk.toString();
    });

    py.stderr.on("data", (err) => {
      pyError += err.toString();
    });

    py.on("close", (code) => {
      if (code !== 0) {
        console.error(" Python script error:", pyError);
        return res.status(500).json({ error: "Python script failed", details: pyError });
      }
      try {
        const result = JSON.parse(pyData);
        res.json(result);
      } catch (e) {
        console.error(" Failed to parse Python response:", pyData);
        res.status(500).json({ error: "Invalid Python output" });
      }
    });
  } catch (err) {
    console.error(" Server error in /api/yield:", err);
    res.status(500).json({ error: "Yield prediction failed" });
  }
});

export default router;
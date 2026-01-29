import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rent: { type: Number, required: true },
  image: { type: String },
  contact_no: { type: String, required: true },
  isBooked: { type: Boolean, default: false },
  bookedBy: { type: String, default: "" },
});

export default mongoose.model("Equipment", equipmentSchema);

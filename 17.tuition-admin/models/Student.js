import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: Number,
  email: String,
  course: String,
  phone: String,
});

export default mongoose.model("Student", studentSchema);

import Doctor from "../models/Doctor.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const createToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "8h", algorithm: "HS256" });
};

// Register a new doctor
export const registerDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, experience, gender } = req.body;

    if (typeof name !== "string" || !name.trim() || name.length > 100 || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72 || typeof specialization !== "string" || !specialization.trim() || specialization.length > 100 || !Number.isFinite(Number(experience)) || Number(experience) < 0 || Number(experience) > 80 || !["male", "female", "other"].includes(gender)) return res.status(400).json({ message: "Enter valid profile details and a password of 8+ characters (maximum 72 UTF-8 bytes)." });

    const existing = await Doctor.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already in use." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newDoctor = new Doctor({
      name,
      email,
      password: hashedPassword,
      specialization,
      experience,
      gender,
      role: "doctor",
    });

    await newDoctor.save();

    const token = createToken(newDoctor._id, "doctor");

    res.status(201).json({
      message: "Doctor registered successfully.",
      token,
      user: {
        id: newDoctor._id,
        name: newDoctor.name,
        email: newDoctor.email,
        role: newDoctor.role,
        specialization: newDoctor.specialization,
        gender: newDoctor.gender,
      },
    });
  } catch {

    res.status(500).json({ message: "Server error." });
  }
};

// Login a doctor
export const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || email.length > 254 || typeof password !== "string" || Buffer.byteLength(password, "utf8") > 72) return res.status(400).json({ message: "Enter a valid email and password." });

    const doctor = await Doctor.findOne({ email });
    if (!doctor) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const token = createToken(doctor._id, "doctor");

    res.status(200).json({
      token,
      user: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        role: doctor.role,
        specialization: doctor.specialization,
        gender: doctor.gender,
      },
    });
  } catch {

    res.status(500).json({ message: "Server error." });
  }
};

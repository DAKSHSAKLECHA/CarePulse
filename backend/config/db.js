import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000, socketTimeoutMS: 15000, maxPoolSize: 10 });
    console.log("MongoDB Connected Successfully");
  } catch {
    console.error("MongoDB connection failed. Check the private database configuration.");
    process.exit(1);
  }
};

export default connectDB;

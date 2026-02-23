import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) throw new Error("❌ Missing MONGODB_URI in .env.local");

let connectPromise: Promise<typeof mongoose> | null = null;
let hasLoggedFailure = false;

// Configure mongoose for better performance
mongoose.set('strictQuery', true);

const connectionOptions = {
  maxPoolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
};

export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  if (connectPromise) return connectPromise;
  
  connectPromise = mongoose.connect(MONGODB_URI, connectionOptions)
    .then((conn) => {
      console.log('✅ MongoDB connected successfully');
      return conn;
    })
    .catch((err) => {
      if (!hasLoggedFailure) {
        hasLoggedFailure = true;
        console.error('❌ MongoDB connection failed:', err.message);
      }
      // Allow future retries only if connection state changes
      connectPromise = null;
      return Promise.reject(err);
    });
  return connectPromise;
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed.');
  process.exit(0);
});



// server.js
import { MongoClient, ServerApiVersion } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

// Use your full connection string from .env
const uri = process.env.MONGO_URI;

// Create a MongoClient with Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect to MongoDB Atlas
    await client.connect();

    // Ping the database to confirm connection
    await client.db("tuitionDB").command({ ping: 1 });
    console.log("✅ Pinged your deployment. Successfully connected to MongoDB!");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  } finally {
    // Close the client when done (optional in long-running apps)
    await client.close();
  }
}

run();

import mongoose from 'mongoose';
import { connectDB } from './db';

async function resetDatabase() {
  try {
    await connectDB();
    
    const db = mongoose.connection.db;
    if (!db) throw new Error('Database connection not established');
    
    // Drop entire database to start fresh
    await db.dropDatabase();
    console.log('✅ Database reset completed');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  }
}

resetDatabase();
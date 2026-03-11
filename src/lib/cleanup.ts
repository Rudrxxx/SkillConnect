import mongoose from 'mongoose';
import { connectDB } from './db';

async function cleanupDatabase() {
  try {
    await connectDB();
    
    const db = mongoose.connection.db;
    if (!db) throw new Error('Database connection not established');
    
    // Drop problematic indexes
    try {
      await db.collection('userdatas').dropIndex('reviews_1');
      console.log('✅ Dropped reviews index');
    } catch (e) {
      console.log('ℹ️ Reviews index not found or already dropped');
    }
    
    // Recreate collection with proper schema
    try {
      await db.collection('userdatas').drop();
      console.log('✅ Dropped userdatas collection');
    } catch (e) {
      console.log('ℹ️ Collection not found or already dropped');
    }
    
    console.log('✅ Database cleanup completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  }
}

cleanupDatabase();
import mongoose from 'mongoose';
import { connectDB } from './db';

export async function createIndexes() {
  try {
    await connectDB();
    
    const db = mongoose.connection.db;
    if (!db) throw new Error('Database connection not established');
    
    // User indexes
    await db.collection('userdatas').createIndex({ userId: 1 }, { unique: true });
    await db.collection('userdatas').createIndex({ role: 1 });
    await db.collection('userdatas').createIndex({ skills: 1 });
    
    // Job indexes
    await db.collection('jobs').createIndex({ jobId: 1 }, { unique: true });
    await db.collection('jobs').createIndex({ status: 1 });
    await db.collection('jobs').createIndex({ clientId: 1 });
    await db.collection('jobs').createIndex({ freelancerId: 1 });
    await db.collection('jobs').createIndex({ category: 1 });
    await db.collection('jobs').createIndex({ createdAt: -1 });
    await db.collection('jobs').createIndex({ 
      status: 1, 
      freelancerId: 1 
    }); // Compound index for open jobs
    
    // Proposal indexes
    await db.collection('proposals').createIndex({ proposalId: 1 }, { unique: true });
    await db.collection('proposals').createIndex({ jobId: 1 });
    await db.collection('proposals').createIndex({ freelancerId: 1 });
    await db.collection('proposals').createIndex({ status: 1 });
    await db.collection('proposals').createIndex({ 
      jobId: 1, 
      freelancerId: 1 
    }, { unique: true }); // Prevent duplicate proposals
    
    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
  }
}
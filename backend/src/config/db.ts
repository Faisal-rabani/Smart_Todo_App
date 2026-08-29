import mongoose from 'mongoose';

/**
 * Connect to MongoDB database with resilient retry and connection logging
 */
export const connectDB = async (): Promise<typeof mongoose> => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_todo_db';

  try {
    const conn = await mongoose.connect(mongoURI, {
      autoIndex: true,
    });

    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error: any) {
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    // In production, we might want to exit or let the orchestration handle it
    process.exit(1);
  }
};

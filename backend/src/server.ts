import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import app from './app';
import { connectDB } from './config/db';

const PORT = process.env.PORT || 5000;

/**
 * Bootstrap server and database connection
 */
const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(`🚀 Smart Todo Server running on port: ${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 Base API URL: http://localhost:${PORT}/api`);
      console.log(`=========================================`);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err: Error) => {
      console.error(`[Unhandled Rejection] ${err.name}: ${err.message}`);
      server.close(() => process.exit(1));
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err: Error) => {
      console.error(`[Uncaught Exception] ${err.name}: ${err.message}`);
      server.close(() => process.exit(1));
    });
  } catch (error: any) {
    console.error(`[Bootstrap Error] Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

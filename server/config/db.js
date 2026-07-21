import mongoose from 'mongoose';

const dropLegacyIndex = async (conn) => {
  try {
    const db = conn.connection.db;
    const collections = await db.listCollections({ name: 'users' }).toArray();
    if (collections.length > 0) {
      const usersCollection = db.collection('users');
      const indexes = await usersCollection.indexes();
      const hasUsernameIndex = indexes.some((index) => index.name === 'username_1');
      if (hasUsernameIndex) {
        await usersCollection.dropIndex('username_1');
        console.log('Successfully dropped legacy unique index: username_1');
      }
    }
  } catch (indexError) {
    console.log('Failed to check/drop legacy username_1 index:', indexError.message);
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await dropLegacyIndex(conn);
  } catch (error) {
    console.error(`Primary MongoDB Connection Error: ${error.message}`);

    if (process.env.NODE_ENV !== 'production') {
      console.log('Attempting to fall back to an in-memory MongoDB server for local development...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        
        console.log(`Starting in-memory database at ${mongoUri}`);
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB Connected (In-Memory Fallback): ${conn.connection.host}`);
        
        await dropLegacyIndex(conn);
        return;
      } catch (fallbackError) {
        console.error(`In-Memory Fallback Failed: ${fallbackError.message}`);
      }
    }

    console.error('\n======================================================');
    console.error('DATABASE CONNECTION ERROR');
    console.error('Could not connect to MongoDB Atlas. Please ensure your IP address is whitelisted.');
    console.error('Current Public IP: 104.28.157.139');
    console.error('Current Public IPv6: 2a09:bac1:36e0:1468::242:83');
    console.error('Atlas Security Whitelist Docs: https://www.mongodb.com/docs/atlas/security-whitelist/');
    console.error('======================================================\n');
    
    process.exit(1);
  }
};

export default connectDB;

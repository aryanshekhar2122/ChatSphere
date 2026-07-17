import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Drop legacy index if it exists in the collection to prevent duplicate null key constraint conflicts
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
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;

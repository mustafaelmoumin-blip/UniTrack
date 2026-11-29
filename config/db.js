const mongoose = require('mongoose');

// Connect using the private URI stored in the local environment file.
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('replace_with_your')) {
    throw new Error('Add your MongoDB Atlas URI to the .env file.');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');
}

module.exports = connectDB;

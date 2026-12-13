const mongoose = require('mongoose');

async function connectToDatabase() {
    if (!process.env.CONNECTION_STRING) throw new Error('CONNECTION_STRING is missing. Check the backend .env file.');
    await mongoose.connect(process.env.CONNECTION_STRING, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
}

module.exports = connectToDatabase;

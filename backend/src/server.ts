import express from 'express';
import cors from 'cors';
import { Submission } from './models/Submission';
import mongoose from 'mongoose';

const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/sheCanDB')
  .then(() => console.log('✅ Connected to MongoDB Successfully'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));


app.use(cors({
  origin: 'http://localhost:5173', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));


app.use(express.json());



// --- GET Route:  ---
app.get('/api/admin/submissions', async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 });
    res.status(200).json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch data' });
  }
});

// --- POST Route:  ---
app.post('/api/submissions', async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, topic, message } = req.body;

    
    const newSubmission = new Submission({
      firstName,
      lastName,
      email,
      phoneNumber,
      topic,
      message
    });

    
    await newSubmission.save();
    res.status(201).json({ message: 'Submission saved successfully!' });
  } catch (error) {
    console.error("Database save crash error details:", error);
    res.status(500).json({ message: 'Failed to write data to database.' });
  }
});


app.listen(3000, () => {
  console.log('🚀 Backend running smoothly on http://localhost:3000');
});
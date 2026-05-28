import express from 'express';
import cors from 'cors';
import { Submission } from './models/Submission';
import mongoose from 'mongoose';

const app = express();

// 1. Dynamic Database Connection: Fallback to local only if MONGODB_URI isn't provided by Render
const databaseUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sheCanDB';

mongoose.connect(databaseUrl)
  .then(() => console.log('✅ Connected to MongoDB Successfully'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// 2. Production-Ready CORS Setup (Supports dynamic Vercel preview links!)
const allowedOrigins = [
  'http://localhost:5173',
  'https://she-can-foundation-techno5.vercel.app' // Your main production domain
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow server-to-server or tools like Postman (where origin is undefined)
    if (!origin) return callback(null, true);
    
    // Check if the origin is explicitly listed OR if it's a dynamic Vercel deployment link
    if (allowedOrigins.indexOf(origin) !== -1 || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    } else {
      return callback(new Error('Blocked by CORS policy'), false);
    }
  },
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

// 3. Dynamic Port Binding: Render automatically assigns a random port via process.env.PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running smoothly on port ${PORT}`);
});
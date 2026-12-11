require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');
const MongoDBStore = require('connect-mongodb-session')(session);

const storeRouter = require('./routes/storeRouter');
const hostRouter = require('./routes/hostRouter');
const authRouter = require('./routes/authRouter');

const {
  MONGODB_URI,
  SESSION_SECRET,
  CLIENT_URL = 'http://localhost:5173',
  COOKIE_SAME_SITE = 'lax',
  NODE_ENV,
  PORT = 3004,
} = process.env;

if (!MONGODB_URI || !SESSION_SECRET) {
  console.error('Missing MONGODB_URI or SESSION_SECRET. Copy .env.example to .env and fill them in.');
  process.exit(1);
}

const isProd = NODE_ENV === 'production';
const app = express();
if (isProd) app.set('trust proxy', 1);

const store = new MongoDBStore({ uri: MONGODB_URI, collection: 'sessions' });
store.on('error', (error) => console.log('Session Store Error:', error));

app.use(cors({ origin: CLIENT_URL.split(','), credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
      httpOnly: true,
      sameSite: COOKIE_SAME_SITE,
      secure: isProd || COOKIE_SAME_SITE === 'none',
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

// Uploaded photos and house-rules PDFs
app.use('/Image', express.static(path.join(__dirname, 'Image')));

app.get('/api/health', (req, res) => res.json({ ok: true, app: 'Ashray' }));
app.use('/api/auth', authRouter);
app.use('/api/host', hostRouter);
app.use('/api', storeRouter);

app.use('/api', (req, res) => res.status(404).json({ errors: ['Route not found'] }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ errors: ['File is too large (max 8 MB)'] });
  }
  res.status(err.status || 500).json({ errors: ['Something went wrong on our side. Please try again.'] });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Ashray API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.log('Error while connecting to MongoDB:', err);
    process.exit(1);
  });

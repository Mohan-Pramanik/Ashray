require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const MongoDBStore = require('connect-mongodb-session')(session);

const rootDir = require('./utils/pathUtils');
const storeRouter = require('./routes/storeRouter');
const hostRouter = require('./routes/hostRouter');
const authRouter = require('./routes/authRouter');
const errorController = require('./controllers/error');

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

// ---- File uploads (multer) : needed by hostController (req.files) ----
const randomString = (length) => {
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters[Math.floor(Math.random() * characters.length)];
  }
  return result;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(rootDir, 'Image')),
  filename: (req, file, cb) => cb(null, randomString(10) + '-' + file.originalname),
});

const fileFilter = (req, file, cb) => {
  const isPhoto = file.fieldname === 'photo' &&
    ['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype);
  const isRulesPDF = file.fieldname === 'rulesPDF' && file.mimetype === 'application/pdf';
  cb(null, isPhoto || isRulesPDF);
};

app.use(cors({ origin: CLIENT_URL.split(','), credentials: true }));

app.get('/api/health', (req, res) => res.json({ ok: true, app: 'Ashray' }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  multer({ storage, fileFilter, limits: { fileSize: 8 * 1024 * 1024 } }).fields([
    { name: 'photo' },
    { name: 'rulesPDF', maxCount: 1 },
  ])
);

// Uploaded photos and house-rules PDFs
app.use('/Image', express.static(path.join(rootDir, 'Image')));

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    store,
    cookie: {
      httpOnly: true,
      sameSite: COOKIE_SAME_SITE,
      secure: isProd || COOKIE_SAME_SITE === 'none',
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

app.use((req, res, next) => {
  req.isLoggedIn = Boolean(req.session.isLoggedIn);
  next();
});

// Routes (paths must stay /api/..., the React app calls /api/login, /api/signup, etc.)
app.use('/api', storeRouter);
app.use('/api/host', (req, res, next) => {
  if (req.isLoggedIn) return next();
  return res.status(401).json({ errors: ['Please log in to continue'] });
});
app.use('/api', authRouter);
app.use('/api/host', hostRouter);

app.use(errorController.pageNotFound);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ errors: ['File is too large (max 8 MB)'] });
  }
  res.status(err.status || 500).json({ errors: [err.message || 'Something went wrong'] });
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
const path = require('path');
const multer = require('multer');

const IMAGE_DIR = path.join(__dirname, '..', 'Image');

const randomString = (length) => {
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters[Math.floor(Math.random() * characters.length)];
  }
  return result;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, IMAGE_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^\w.\-]+/g, '_');
    cb(null, `${randomString(10)}-${safeName}`);
  },
});

// Same rules as before: photos must be jpeg/png, house rules must be a PDF
const fileFilter = (req, file, cb) => {
  const isPhoto =
    file.fieldname === 'photo' &&
    ['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype);
  const isRulesPDF =
    file.fieldname === 'rulesPDF' && file.mimetype === 'application/pdf';
  cb(null, isPhoto || isRulesPDF);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});

exports.homeUpload = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'rulesPDF', maxCount: 1 },
]);
exports.IMAGE_DIR = IMAGE_DIR;

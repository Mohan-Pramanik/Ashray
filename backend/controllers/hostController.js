const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Home = require('../models/home');
const User = require('../models/user');
const Booking = require('../models/booking');
const { IMAGE_DIR } = require('../middleware/upload');

const removeFile = (relativeOrName) => {
  if (!relativeOrName) return;
  const file = path.join(IMAGE_DIR, path.basename(relativeOrName));
  fs.unlink(file, (err) => {
    if (err && err.code !== 'ENOENT') console.log('Could not delete file:', err.message);
  });
};

const cleanupUploads = (files = {}) => {
  Object.values(files).flat().forEach((f) => removeFile(f.filename));
};

const validate = ({ houseName, price, location, rating }) => {
  const errors = [];
  if (!houseName || !houseName.trim()) errors.push('Please enter a name for your home');
  if (!location || !location.trim()) errors.push('Please enter a location');
  if (!(Number(price) > 0)) errors.push('Price per night must be more than 0');
  const r = Number(rating);
  if (rating === '' || rating === undefined || isNaN(r) || r < 0 || r > 5) {
    errors.push('Rating must be a number between 0 and 5');
  }
  return errors;
};

exports.getHostHomes = async (req, res) => {
  const homes = await Home.find();
  res.json({ homes });
};

exports.postAddHome = async (req, res) => {
  const files = req.files || {};
  const photo = files.photo && files.photo[0];
  const rulesPDF = files.rulesPDF && files.rulesPDF[0];

  const errors = validate(req.body);
  if (!photo) errors.push('Please upload a JPG or PNG photo of your home');
  if (errors.length) {
    cleanupUploads(files);
    return res.status(422).json({ errors });
  }

  const { houseName, price, location, rating, description } = req.body;
  const home = await new Home({
    houseName: houseName.trim(),
    price,
    location: location.trim(),
    rating,
    photo: `Image/${photo.filename}`,
    rulesPDF: rulesPDF ? rulesPDF.filename : undefined,
    description,
  }).save();

  res.status(201).json({ home });
};

exports.putEditHome = async (req, res) => {
  const { homeId } = req.params;
  const files = req.files || {};

  if (!mongoose.isValidObjectId(homeId)) {
    cleanupUploads(files);
    return res.status(404).json({ errors: ['Home not found'] });
  }

  const errors = validate(req.body);
  if (errors.length) {
    cleanupUploads(files);
    return res.status(422).json({ errors });
  }

  const { houseName, price, location, rating, description } = req.body;
  const updateData = { houseName: houseName.trim(), price, location: location.trim(), rating, description };

  const photo = files.photo && files.photo[0];
  const rulesPDF = files.rulesPDF && files.rulesPDF[0];
  if (photo) updateData.photo = `Image/${photo.filename}`;
  if (rulesPDF) updateData.rulesPDF = rulesPDF.filename;

  const before = await Home.findByIdAndUpdate(homeId, updateData, { returnDocument: 'before' });
  if (!before) {
    cleanupUploads(files);
    return res.status(404).json({ errors: ['Home not found'] });
  }

  if (photo) removeFile(before.photo);
  if (rulesPDF) removeFile(before.rulesPDF);

  const home = await Home.findById(homeId);
  res.json({ home });
};

exports.deleteHome = async (req, res) => {
  const { homeId } = req.params;
  if (!mongoose.isValidObjectId(homeId)) {
    return res.status(404).json({ errors: ['Home not found'] });
  }
  const home = await Home.findByIdAndDelete(homeId);
  if (!home) return res.status(404).json({ errors: ['Home not found'] });

  removeFile(home.photo);
  removeFile(home.rulesPDF);
  await Promise.all([
    User.updateMany({}, { $pull: { favourites: home._id } }),
    Booking.deleteMany({ home: home._id }),
  ]);

  res.json({ message: 'Home deleted' });
};

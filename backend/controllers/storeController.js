const mongoose = require('mongoose');
const Home = require('../models/home');
const User = require('../models/user');
const Booking = require('../models/booking');

const isValidId = (id) => mongoose.isValidObjectId(id);

exports.getHomes = async (req, res) => {
  const homes = await Home.find();
  res.json({ homes });
};

exports.getHomeDetails = async (req, res) => {
  const { homeId } = req.params;
  if (!isValidId(homeId)) return res.status(404).json({ errors: ['Home not found'] });
  const home = await Home.findById(homeId);
  if (!home) return res.status(404).json({ errors: ['Home not found'] });
  res.json({ home });
};

/* ---------- Favourites ---------- */

exports.getFavourites = async (req, res) => {
  const user = await User.findById(req.session.user.id).populate('favourites');
  res.json({ homes: user ? user.favourites : [] });
};

exports.postAddToFavourite = async (req, res) => {
  const homeId = req.body.homeId || req.body.id;
  if (!isValidId(homeId)) return res.status(400).json({ errors: ['Invalid home id'] });
  if (!(await Home.exists({ _id: homeId }))) {
    return res.status(404).json({ errors: ['Home not found'] });
  }

  const user = await User.findById(req.session.user.id);
  if (!user.favourites.some((f) => f.toString() === homeId)) {
    user.favourites.push(homeId);
    await user.save();
  }
  res.status(201).json({ favourites: user.favourites.map(String) });
};

exports.deleteFavourite = async (req, res) => {
  const { homeId } = req.params;
  const user = await User.findById(req.session.user.id);
  user.favourites = user.favourites.filter((f) => f.toString() !== homeId);
  await user.save();
  res.json({ favourites: user.favourites.map(String) });
};

/* ---------- Bookings ---------- */

const DAY = 24 * 60 * 60 * 1000;

exports.getBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.session.user.id })
    .populate('home')
    .sort({ checkIn: 1 });
  // Drop bookings whose home was removed by a host
  res.json({ bookings: bookings.filter((b) => b.home) });
};

exports.postBooking = async (req, res) => {
  const { homeId, checkIn, checkOut } = req.body;
  const guests = Number(req.body.guests);

  if (!isValidId(homeId)) return res.status(400).json({ errors: ['Invalid home id'] });
  const home = await Home.findById(homeId);
  if (!home) return res.status(404).json({ errors: ['Home not found'] });

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (isNaN(start) || isNaN(end)) {
    return res.status(422).json({ errors: ['Please choose check-in and check-out dates'] });
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (start < today) {
    return res.status(422).json({ errors: ['Check-in cannot be in the past'] });
  }
  const nights = Math.round((end - start) / DAY);
  if (nights < 1) {
    return res.status(422).json({ errors: ['Check-out must be after check-in'] });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 12) {
    return res.status(422).json({ errors: ['Guests must be between 1 and 12'] });
  }

  const booking = await new Booking({
    user: req.session.user.id,
    home: home._id,
    checkIn: start,
    checkOut: end,
    guests,
    nights,
    totalPrice: nights * home.price,
  }).save();

  res.status(201).json({ booking });
};

exports.deleteBooking = async (req, res) => {
  const { bookingId } = req.params;
  if (!isValidId(bookingId)) return res.status(404).json({ errors: ['Booking not found'] });
  const deleted = await Booking.findOneAndDelete({
    _id: bookingId,
    user: req.session.user.id,
  });
  if (!deleted) return res.status(404).json({ errors: ['Booking not found'] });
  res.json({ message: 'Booking cancelled' });
};

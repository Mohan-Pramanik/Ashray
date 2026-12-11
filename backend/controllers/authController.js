const { check, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

const publicUser = (user) => ({
  id: user._id.toString(),
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  userType: user.userType,
});

const saveSession = (req) =>
  new Promise((resolve, reject) => req.session.save((err) => (err ? reject(err) : resolve())));

exports.getMe = (req, res) => {
  if (req.session?.isLoggedIn && req.session.user) {
    return res.json({ user: req.session.user });
  }
  res.json({ user: null });
};

exports.postLogin = [
  check('email').trim().isEmail().normalizeEmail(),
  async (req, res) => {
    const { password } = req.body;
    const errors = validationResult(req);
    if (!errors.isEmpty() || !password) {
      return res.status(422).json({ errors: ['Email or password is incorrect'] });
    }

    const user = await User.findOne({ email: req.body.email });
    const matches = user ? await bcrypt.compare(password, user.password) : false;
    if (!matches) {
      return res.status(422).json({ errors: ['Email or password is incorrect'] });
    }

    req.session.isLoggedIn = true;
    req.session.user = publicUser(user);
    await saveSession(req);
    res.json({ user: req.session.user });
  },
];

exports.postLogout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
};

exports.postSignUp = [
  check('firstName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('First name must be between 2 and 100 characters long')
    .matches(/^[A-Za-z]+$/)
    .withMessage('First name must contain only letters'),

  check('lastName')
    .trim()
    .matches(/^[A-Za-z]*$/)
    .withMessage('Last name must contain only letters'),

  check('email').isEmail().withMessage('Please enter a valid email address').normalizeEmail(),

  check('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number')
    .matches(/[\W_]/)
    .withMessage('Password must contain at least one special character'),

  check('confirmPassword')
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match');
      return true;
    }),

  check('userType').isIn(['guest', 'host']).withMessage('Please select a valid user type'),

  check('termAccept')
    .custom((v) => v === true || v === 'true' || v === 'termAccept')
    .withMessage('You must accept the terms and conditions'),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array().map((e) => e.msg) });
    }

    const { firstName, lastName, email, password, userType } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(422).json({ errors: ['An account with this email already exists'] });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      userType,
    }).save();

    res.status(201).json({ message: 'Account created', user: publicUser(user) });
  },
];

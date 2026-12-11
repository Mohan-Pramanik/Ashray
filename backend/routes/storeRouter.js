const express = require('express');
const storeController = require('../controllers/storeController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/homes', storeController.getHomes);
router.get('/homes/:homeId', storeController.getHomeDetails);

// Logged-in users
router.get('/favourites', requireAuth, storeController.getFavourites);
router.post('/favourites', requireAuth, storeController.postAddToFavourite);
router.delete('/favourites/:homeId', requireAuth, storeController.deleteFavourite);

router.get('/bookings', requireAuth, storeController.getBookings);
router.post('/bookings', requireAuth, storeController.postBooking);
router.delete('/bookings/:bookingId', requireAuth, storeController.deleteBooking);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
	getCart,
	addToCart,
	updateCartItem,
	removeFromCart,
	clearCart,
	saveForLater,
	moveToCart,
	removeSavedItem,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getCart);
router.post('/add', addToCart);
router.put('/item/:itemId', updateCartItem);
router.delete('/remove/:productId', removeFromCart);
router.delete('/clear', clearCart);
router.post('/save-for-later', saveForLater);
router.post('/move-to-cart', moveToCart);
router.delete('/saved/:productId', removeSavedItem);

module.exports = router;

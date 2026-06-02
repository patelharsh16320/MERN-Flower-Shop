const express = require('express');
const router = express.Router();
const { updateProfile, changePassword, addAddress, updateAddress, deleteAddress, setDefaultAddress } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.patch('/addresses/:addressId/default', setDefaultAddress);
router.delete('/addresses/:addressId', deleteAddress);

module.exports = router;

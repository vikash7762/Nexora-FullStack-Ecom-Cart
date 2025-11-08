// backend/routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose'); // Needed for ObjectId in receipt
const CartItem = require('../models/Cart');
const Product = require('../models/Product'); 

// @route   POST /api/cart: Add item to cart or update quantity
router.post('/', async (req, res) => {
    const { productId, qty } = req.body;
    
    try {
        let cartItem = await CartItem.findOne({ productId });

        if (cartItem) {
            cartItem.quantity += qty || 1; 
            await cartItem.save();
        } else {
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).json({ msg: 'Product not found' });
            }

            cartItem = new CartItem({
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: qty || 1
            });
            await cartItem.save();
        }

        res.json(cartItem);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/cart: Get cart contents and calculate total
router.get('/', async (req, res) => {
    try {
        const cartItems = await CartItem.find();
        
        let total = 0;
        cartItems.forEach(item => {
            total += item.price * item.quantity;
        });

        res.json({ cartItems, total: total.toFixed(2) });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/cart/:id: Remove item from cart
router.delete('/:id', async (req, res) => {
    try {
        const item = await CartItem.findByIdAndDelete(req.params.id);
        
        if (!item) {
            return res.status(404).json({ msg: 'Cart item not found' });
        }
        
        res.json({ msg: 'Cart item removed' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/checkout: Mocks the checkout process
router.post('/checkout', async (req, res) => {
    try {
        const cartItems = await CartItem.find();
        
        if (cartItems.length === 0) {
            return res.status(400).json({ msg: 'Cart is empty, cannot checkout.' });
        }

        let finalTotal = 0;
        cartItems.forEach(item => {
            finalTotal += item.price * item.quantity;
        });

        // Mock Receipt
        const receipt = {
            transactionId: new mongoose.Types.ObjectId().toHexString(), 
            totalAmount: finalTotal.toFixed(2),
            itemCount: cartItems.length,
            timestamp: new Date().toISOString(),
        };

        // Clear the cart
        await CartItem.deleteMany({}); 

        // Send the mock receipt back
        res.json(receipt);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error during checkout');
    }
});

module.exports = router;
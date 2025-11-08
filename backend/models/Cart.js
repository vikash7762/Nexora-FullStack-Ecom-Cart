// backend/models/Cart.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CartItemSchema = new Schema({
    productId: {
        type: Schema.Types.ObjectId, // References the Product model
        required: true
    },
    name: { // Store the name for easy retrieval without extra joins
        type: String,
        required: true
    },
    price: { // Store price at time of addition
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        default: 1,
        min: 1
    }
});

module.exports = mongoose.model('CartItem', CartItemSchema);
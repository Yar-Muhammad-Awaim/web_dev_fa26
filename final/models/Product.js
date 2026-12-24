const mongoose = require('mongoose');

const PRODUCT_CATEGORIES = [
    'Fiction',
    'Mystery',
    'Adventure',
    "Children's books"
];

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required.'],
            trim: true
        },
        price: {
            type: Number,
            required: [true, 'Price is required.'],
            min: [0, 'Price must be 0 or greater.']
        },
        category: {
            type: String,
            required: [true, 'Category is required.'],
            enum: {
                values: PRODUCT_CATEGORIES,
                message: 'Category must be one of: Fiction, Mystery, Adventure, or Children\'s books.'
            }
        },
        image: {
            type: String,
            trim: true,
            default: '/images/pride-prejudice.jpg'
        },
        description: {
            type: String,
            trim: true,
            default: ''
        },
        stock: {
            type: Number,
            min: [0, 'Stock must be 0 or greater.'],
            default: 10
        }
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;

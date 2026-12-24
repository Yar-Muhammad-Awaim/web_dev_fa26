const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (req, res, next) => {
    try {
        const products = await Product.find().sort({ createdAt: -1, _id: -1 });
        res.render('index', { products });
    } catch (err) {
        next(err);
    }
});

router.get('/products/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).render('404', {
                heading: 'Product not found',
                message: 'The book you requested could not be found in our catalogue.'
            });
        }

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).render('404', {
                heading: 'Product not found',
                message: 'The book you requested could not be found in our catalogue.'
            });
        }

        res.render('product', { product });
    } catch (err) {
        next(err);
    }
});

module.exports = router;

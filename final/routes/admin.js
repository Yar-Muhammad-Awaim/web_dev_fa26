const express = require('express');
const Product = require('../models/Product');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

router.get('/login', (req, res) => {
    if (req.session && req.session.isAdmin) {
        return res.redirect('/admin/products');
    }
    res.render('admin/login', { error: null });
});

router.post('/login', (req, res) => {
    const submittedPassword = typeof req.body.password === 'string' ? req.body.password : '';
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminPassword && submittedPassword === adminPassword) {
        req.session.isAdmin = true;
        return res.redirect('/admin/products');
    }

    return res.status(401).render('admin/login', {
        error: 'Invalid admin password. Please try again.'
    });
});

// Protect every /admin route below this point
router.use(requireAdmin);

router.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }
        res.clearCookie('connect.sid');
        return res.redirect('/admin/login');
    });
});

router.get('/products', async (req, res, next) => {
    try {
        const products = await Product.find().sort({ createdAt: -1, _id: -1 });
        res.render('admin/products', { products });
    } catch (err) {
        next(err);
    }
});

module.exports = router;

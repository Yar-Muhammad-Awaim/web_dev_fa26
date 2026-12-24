const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { PRODUCT_CATEGORIES } = require('../models/Product');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

const LOW_STOCK_LIMIT = 3;

function buildProductPayload(body = {}, isUpdate = false) {
    const safeBody = body || {};
    const rawName = typeof safeBody.name === 'string' ? safeBody.name : '';
    const rawPrice = typeof safeBody.price === 'string' ? safeBody.price.trim() : safeBody.price;
    const rawCategory = typeof safeBody.category === 'string' ? safeBody.category.trim() : '';
    const rawImage = typeof safeBody.image === 'string' ? safeBody.image.trim() : '';
    const rawDescription = typeof safeBody.description === 'string' ? safeBody.description.trim() : '';
    const rawStock = typeof safeBody.stock === 'string' ? safeBody.stock.trim() : safeBody.stock;

    const payload = {
        name: rawName,
        price: rawPrice === '' || rawPrice === undefined ? (isUpdate ? null : undefined) : rawPrice,
        category: rawCategory,
        image: rawImage || '/images/pride-prejudice.jpg',
        description: rawDescription
    };

    if (rawStock === '' || rawStock === undefined) {
        if (!isUpdate) {
            // Let Mongoose apply default stock (10) on creation
            payload.stock = undefined;
        }
    } else {
        payload.stock = rawStock;
    }

    return payload;
}

function buildFormValues(body = {}) {
    const safeBody = body || {};
    return {
        name: typeof safeBody.name === 'string' ? safeBody.name : '',
        price: safeBody.price !== undefined && safeBody.price !== null ? String(safeBody.price) : '',
        category: typeof safeBody.category === 'string' ? safeBody.category : '',
        image: typeof safeBody.image === 'string' ? safeBody.image : '',
        description: typeof safeBody.description === 'string' ? safeBody.description : '',
        stock: safeBody.stock !== undefined && safeBody.stock !== null ? String(safeBody.stock) : ''
    };
}

function extractValidationErrors(err) {
    if (err.name === 'ValidationError' && err.errors) {
        return Object.values(err.errors).map((fieldErr) => {
            if (fieldErr.name === 'CastError') {
                return `${fieldErr.path.charAt(0).toUpperCase() + fieldErr.path.slice(1)} must be a valid number.`;
            }
            return fieldErr.message;
        });
    }
    if (err.name === 'CastError' && err.path) {
        return [`${err.path.charAt(0).toUpperCase() + err.path.slice(1)} must be a valid number.`];
    }
    return null;
}

function renderNotFound(res) {
    return res.status(404).render('404', {
        heading: 'Product not found',
        message: 'The product you tried to manage does not exist.'
    });
}

router.get('/login', (req, res) => {
    if (req.session && req.session.isAdmin) {
        return res.redirect('/admin/products');
    }
    res.render('admin/login', { error: null });
});

router.post('/login', (req, res) => {
    const body = req.body || {};
    const submittedPassword = typeof body.password === 'string' ? body.password : '';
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
        res.render('admin/products', {
            products,
            lowStockLimit: LOW_STOCK_LIMIT
        });
    } catch (err) {
        next(err);
    }
});

router.get('/products/new', (req, res) => {
    res.render('admin/product-form', {
        mode: 'create',
        formAction: '/admin/products',
        categories: PRODUCT_CATEGORIES,
        formValues: {
            name: '',
            price: '',
            category: '',
            image: '/images/pride-prejudice.jpg',
            description: '',
            stock: '10'
        },
        errors: []
    });
});

router.post('/products', async (req, res, next) => {
    try {
        const payload = buildProductPayload(req.body, false);
        await Product.create(payload);
        req.flash('success', 'Product created');
        return res.redirect('/admin/products');
    } catch (err) {
        const validationErrors = extractValidationErrors(err);
        if (validationErrors) {
            return res.status(422).render('admin/product-form', {
                mode: 'create',
                formAction: '/admin/products',
                categories: PRODUCT_CATEGORIES,
                formValues: buildFormValues(req.body),
                errors: validationErrors
            });
        }
        return next(err);
    }
});

router.get('/products/:id/edit', async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return renderNotFound(res);
        }

        const product = await Product.findById(id);
        if (!product) {
            return renderNotFound(res);
        }

        return res.render('admin/product-form', {
            mode: 'edit',
            formAction: `/admin/products/${product._id}`,
            categories: PRODUCT_CATEGORIES,
            formValues: {
                name: product.name,
                price: String(product.price),
                category: product.category,
                image: product.image || '',
                description: product.description || '',
                stock: String(product.stock)
            },
            errors: []
        });
    } catch (err) {
        return next(err);
    }
});

router.post('/products/:id', async (req, res, next) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return renderNotFound(res);
    }

    try {
        const payload = buildProductPayload(req.body, true);
        const updated = await Product.findByIdAndUpdate(id, payload, {
            returnDocument: 'after',
            runValidators: true
        });

        if (!updated) {
            return renderNotFound(res);
        }

        req.flash('success', 'Product updated');
        return res.redirect('/admin/products');
    } catch (err) {
        const validationErrors = extractValidationErrors(err);
        if (validationErrors) {
            return res.status(422).render('admin/product-form', {
                mode: 'edit',
                formAction: `/admin/products/${id}`,
                categories: PRODUCT_CATEGORIES,
                formValues: buildFormValues(req.body),
                errors: validationErrors
            });
        }
        return next(err);
    }
});

router.post('/products/:id/delete', async (req, res, next) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return renderNotFound(res);
    }

    try {
        const deleted = await Product.findByIdAndDelete(id);
        if (!deleted) {
            return renderNotFound(res);
        }

        req.flash('success', 'Product deleted');
        return res.redirect('/admin/products');
    } catch (err) {
        return next(err);
    }
});

module.exports = router;

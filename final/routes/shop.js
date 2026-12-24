const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// Personal numbers derived from FA24-BCS-113 (N = 13):
// S = (13 mod 4) + 4 = 5 products per page
// L = (13 mod 6) + 2 = 3 (stock < 3 and > 0 shows "Low stock")
const PAGE_SIZE = 5;
const LOW_STOCK_LIMIT = 3;

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSortOption(sortParam) {
    switch (sortParam) {
        case 'price_asc':
            return { sortKey: 'price_asc', sortQuery: { price: 1, _id: 1 } };
        case 'price_desc':
            return { sortKey: 'price_desc', sortQuery: { price: -1, _id: 1 } };
        case 'newest':
        default:
            return { sortKey: 'newest', sortQuery: { createdAt: -1, _id: -1 } };
    }
}

function buildPageUrl(pageNumber, { q, category, sort }) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    params.set('page', String(pageNumber));
    return '/?' + params.toString();
}

router.get('/', async (req, res, next) => {
    try {
        const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
        const { sortKey, sortQuery } = buildSortOption(req.query.sort);

        const filter = {};
        if (q) {
            filter.name = { $regex: escapeRegex(q), $options: 'i' };
        }
        if (category) {
            filter.category = category;
        }

        const [categories, totalInCollection, totalMatching] = await Promise.all([
            Product.distinct('category'),
            Product.countDocuments({}),
            Product.countDocuments(filter)
        ]);

        categories.sort((a, b) => a.localeCompare(b));

        const totalPages = Math.max(1, Math.ceil(totalMatching / PAGE_SIZE));
        const parsedPage = Number.parseInt(req.query.page, 10);
        let currentPage = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const products = totalMatching > 0
            ? await Product.find(filter)
                .sort(sortQuery)
                .skip((currentPage - 1) * PAGE_SIZE)
                .limit(PAGE_SIZE)
            : [];

        const hasActiveFilter = Boolean(q || category);

        res.render('index', {
            products,
            categories,
            totalInCollection,
            totalMatching,
            currentPage,
            totalPages,
            pageSize: PAGE_SIZE,
            lowStockLimit: LOW_STOCK_LIMIT,
            filters: { q, category, sort: sortKey },
            hasActiveFilter,
            buildPageUrl
        });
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

        res.render('product', {
            product,
            lowStockLimit: LOW_STOCK_LIMIT
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;

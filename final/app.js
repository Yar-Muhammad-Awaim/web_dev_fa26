require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const shopRouter = require('./routes/shop');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(
    session({
        secret: process.env.SESSION_SECRET || 'book-corner-fallback-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true
        }
    })
);
app.use(flash());

app.use((req, res, next) => {
    res.locals.isAdmin = Boolean(req.session && req.session.isAdmin);
    res.locals.successMessages = req.flash('success');
    res.locals.errorMessages = req.flash('error');
    next();
});

app.use('/', shopRouter);
app.use('/admin', adminRouter);

// Catch-all 404 handler for unknown URLs
app.use((req, res) => {
    res.status(404).render('404', {
        heading: 'Page not found',
        message: 'The page you are looking for could not be found on our shelves.'
    });
});

// Four-parameter error-handling middleware (registered last)
app.use((err, req, res, next) => {
    console.error('Unhandled server error:', err);
    res.status(500).render('500');
});

async function startServer() {
    if (!MONGO_URI) {
        console.error('MongoDB connection failed: MONGO_URI is missing in .env');
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Book Corner server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    }
}

startServer();

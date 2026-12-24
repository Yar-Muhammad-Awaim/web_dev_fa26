require('dotenv').config();

const path = require('path');
const express = require('express');
const shopRouter = require('./routes/shop');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use('/', shopRouter);

app.listen(PORT, () => {
    console.log(`Book Corner server running on http://localhost:${PORT}`);
});

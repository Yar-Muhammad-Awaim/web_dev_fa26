const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
// Generate a fresh session secret for local runs when none is configured.
const { randomBytes } = require("node:crypto");
const path = require("node:path");
const app = express();
const client = new MongoClient(
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/book_corner",
);
const db = client.db();
const products = db.collection("products");
const users = db.collection("users");
const orders = db.collection("orders");
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
    name: "bookCorner",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 3600000 },
  }),
);
app.get("/tailwind.css", (req, res) =>
  res.sendFile(path.resolve(__dirname, "../../tailwind.css")),
);
app.use(express.static(path.join(__dirname, "../public")));

app.get("/api/products", async (req, res) => {
  res.json(await products.find().sort({ id: 1 }).toArray());
});
app.get("/api/products/:id", async (req, res) => {
  const product = await products.findOne({ id: Number(req.params.id) });
  if (!product) return res.status(404).json({ error: "Book not found." });
  res.json(product);
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function checkCredentials(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !emailPattern.test(email)) {
    return res.status(400).json({ error: "Enter a valid email." });
  }
  if (typeof password !== "string" || password.length < 8 || bcrypt.truncates(password)) {
    return res.status(400).json({ error: "Use at least 8 characters and at most 72 bytes." });
  }
  req.body.email = email.toLowerCase();
  next();
}
app.post("/api/auth/register", checkCredentials, async (req, res) => {
  const { email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await users.insertOne({ email, passwordHash });
  req.session.userId = user.insertedId.toString();
  res.status(201).json({ email });
});
app.post("/api/auth/login", checkCredentials, async (req, res) => {
  const { email, password } = req.body;
  const user = await users.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  req.session.userId = user._id.toString();
  res.json({ email });
});
app.get("/api/session", (req, res) => res.json({ loggedIn: Boolean(req.session.userId) }));
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.sendStatus(204));
});

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: "Please log in." });
  next();
}
function validDelivery(details) {
  if (!details) return false;
  if (typeof details.fullName !== "string" || details.fullName.trim().length < 2) return false;
  if (typeof details.address !== "string" || details.address.trim().length < 5) return false;
  if (typeof details.email !== "string" || !emailPattern.test(details.email)) return false;
  if (typeof details.phone !== "string") return false;
  return /^(0|\+92)3\d{9}$/.test(details.phone);
}

app.post("/api/orders", requireLogin, async (req, res) => {
  const { details, items } = req.body || {};
  if (!validDelivery(details)) {
    return res.status(400).json({ error: "Check your delivery details." });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return res.status(400).json({ error: "Invalid cart." });
  }
  const lines = [];
  let total = 0;
  for (const item of items) {
    if (!item || !Number.isInteger(item.id)) {
      return res.status(400).json({ error: "Invalid book ID." });
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return res.status(400).json({ error: "Quantity must be between 1 and 99." });
    }
    const duplicate = lines.find((line) => line.id === item.id);
    if (duplicate) return res.status(400).json({ error: "Duplicate book." });
    // Always use the price stored in MongoDB.
    const book = await products.findOne({ id: item.id });
    if (!book) return res.status(404).json({ error: "Book not found." });
    lines.push({ id: book.id, price: book.price, quantity: item.quantity });
    total += book.price * item.quantity;
  }
  const order = await orders.insertOne({
    userId: req.session.userId,
    details,
    items: lines,
    total,
    createdAt: new Date(),
  });
  res.status(201).json({ orderId: order.insertedId, total });
});
app.use((err, req, res, next) => {
  // MongoDB reports 11000 when an email is already in use.
  if (err.code === 11000) return res.status(409).json({ error: "Email already registered." });
  if (err.status === 400) return res.status(400).json({ error: "Invalid JSON." });
  console.error(err.message);
  res.status(500).json({ error: "Server error." });
});
async function start() {
  await client.connect();
  await users.createIndex({ email: 1 }, { unique: true });
  await products.createIndex({ id: 1 }, { unique: true });
  const count = await products.countDocuments();
  if (count === 0) {
    const books = require("./books.json");
    await products.insertMany(books);
  }
  app.listen(3000, "127.0.0.1", () => console.log("http://127.0.0.1:3000"));
}
start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

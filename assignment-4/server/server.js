const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { Product, User, Order } = require("./models");
// Generate a fresh session secret for local runs when none is configured.
const { randomBytes } = require("node:crypto");
const path = require("node:path");
const app = express();
const port = Number(process.env.PORT || 3000);
const mongoUrl = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/book_corner";
const productFields = "-_id -__v";
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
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
  res.json(await Product.find({}, productFields).sort({ id: 1 }).lean());
});
app.get("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid book ID." });
  }
  const product = await Product.findOne({ id }, productFields).lean();
  if (!product) return res.status(404).json({ error: "Book not found." });
  res.json(product);
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function checkCredentials(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim())) {
    return res.status(400).json({ error: "Enter a valid email." });
  }
  if (typeof password !== "string" || password.length < 8 || bcrypt.truncates(password)) {
    return res.status(400).json({ error: "Use at least 8 characters and at most 72 bytes." });
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

function signIn(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.userId = userId.toString();
      req.session.save((error) => error ? reject(error) : resolve());
    });
  });
}

app.post("/api/auth/register", checkCredentials, async (req, res) => {
  const { email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({ email, passwordHash });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email already registered." });
    }
    throw error;
  }
  await signIn(req, user._id);
  res.status(201).json({ email });
});
app.post("/api/auth/login", checkCredentials, async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).lean();
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  await signIn(req, user._id);
  res.json({ email });
});
app.get("/api/session", (req, res) => {
  res.set("Cache-Control", "no-store").json({ loggedIn: Boolean(req.session.userId) });
});
app.post("/api/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("bookCorner").status(204).end();
  });
});

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: "Please log in." });
  next();
}
function validDelivery(details) {
  if (!details) return false;
  if (typeof details.fullName !== "string" || details.fullName.length < 2 || details.fullName.length > 120) return false;
  if (typeof details.address !== "string" || details.address.length < 5 || details.address.length > 500) return false;
  if (typeof details.email !== "string" || details.email.length > 254 || !emailPattern.test(details.email)) return false;
  if (typeof details.phone !== "string") return false;
  return /^(0|\+92)3\d{9}$/.test(details.phone);
}

app.post("/api/orders", requireLogin, async (req, res) => {
  const { details: submittedDetails, items } = req.body || {};
  const details = Object.fromEntries(
    ["fullName", "email", "phone", "address"].map((name) => {
      const value = submittedDetails?.[name];
      return [name, typeof value === "string" ? value.trim() : value];
    }),
  );
  if (!validDelivery(details)) {
    return res.status(400).json({ error: "Check your delivery details." });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return res.status(400).json({ error: "Invalid cart." });
  }
  const quantities = new Map();
  for (const item of items) {
    if (!item || !Number.isSafeInteger(item.id) || item.id < 1) {
      return res.status(400).json({ error: "Invalid book ID." });
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return res.status(400).json({ error: "Quantity must be between 1 and 99." });
    }
    if (quantities.has(item.id)) return res.status(400).json({ error: "Duplicate book." });
    quantities.set(item.id, item.quantity);
  }
  const books = await Product.find({ id: { $in: [...quantities.keys()] } }, "id title price").lean();
  if (books.length !== quantities.size) return res.status(404).json({ error: "Book not found." });
  // Use the database price for the stored receipt.
  const booksById = new Map(books.map((book) => [book.id, book]));
  const lines = [...quantities].map(([id, quantity]) => {
    const { title, price } = booksById.get(id);
    return { id, title, price, quantity };
  });
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const order = await Order.create({
    userId: req.session.userId,
    details,
    items: lines,
    total,
  });
  res.status(201).json({ orderId: order.id, total });
});
app.use("/api", (req, res) => res.status(404).json({ error: "API route not found." }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status === 400) return res.status(400).json({ error: "Invalid JSON." });
  if (err.status === 413) return res.status(413).json({ error: "Request is too large." });
  console.error(err.message);
  res.status(500).json({ error: "Server error." });
});
async function start() {
  await mongoose.connect(mongoUrl, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Product.init(), Order.init()]);
  const books = require("./books.json");
  await Product.bulkWrite(books.map((book) => ({
    updateOne: { filter: { id: book.id }, update: { $setOnInsert: book }, upsert: true },
  })));
  // Backfill descriptions in databases created by the original submission.
  await Product.bulkWrite(books.map(({ id, description }) => ({
    updateOne: { filter: { id, description: { $exists: false } }, update: { $set: { description } } },
  })));
  const server = app.listen(port, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  console.log(`Book Corner listening at http://127.0.0.1:${port}`);

  function shutdown() {
    server.close(async (error) => {
      try {
        await mongoose.disconnect();
        if (error) throw error;
      } catch (shutdownError) {
        console.error("Could not shut down cleanly.", shutdownError.message);
        process.exitCode = 1;
      }
    });
  }

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
start().catch((error) => {
  console.error("Could not start Book Corner.", error.message);
  process.exitCode = 1;
  return mongoose.disconnect();
});

const { Schema, model } = require("mongoose");

const Product = model("Product", new Schema({
  id: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
}), "products");

const User = model("User", new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
}), "users");

const orderLine = new Schema({
  id: { type: Number, required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
}, { _id: false });

const Order = model("Order", new Schema({
  userId: { type: String, required: true },
  details: {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
  },
  items: [orderLine],
  total: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
}), "orders");

module.exports = { Product, User, Order };

const express = require("express");
const app = express();
const books = [
  { id: 1, title: "Pride and Prejudice", price: 850 },
  { id: 2, title: "The Adventures of Sherlock Holmes", price: 950 },
  { id: 3, title: "Alice’s Adventures in Wonderland", price: 650 },
  { id: 4, title: "Treasure Island", price: 750 },
  { id: 5, title: "Little Women", price: 990 },
];
app.use(express.static(__dirname + "/public"));
app.get("/api/products", (req, res) => res.status(200).json(books));
app.listen(3004, "127.0.0.1", () => console.log("http://127.0.0.1:3004"));

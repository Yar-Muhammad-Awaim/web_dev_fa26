const grid = document.querySelector("#grid");
const parameters = new URLSearchParams(location.search);
const id = Number(parameters.get("id") || 1);

function showBook(book) {
  const card = document.createElement("article");
  card.className = "book-card";
  card.innerHTML = `
    <a class="book-image" href="product.html?id=${book.id}">
      <img src="images/${book.image}" alt="${book.title} cover"></a>
    <div class="book-content">
      <p class="book-category">${book.category}</p>
      <h2 class="book-title"><a href="product.html?id=${book.id}">${book.title}</a></h2>
      <p class="author">${book.author}</p>
      <p class="price">Rs. ${book.price}</p>
      <form><button>Add to Cart</button></form></div>`;
  const form = card.querySelector("form");
  if (grid) {
    grid.append(card);
  } else {
    form.insertAdjacentHTML(
      "afterbegin",
      '<label>Quantity<input type="number" min="1" max="99" value="1" required></label>',
    );
    document.querySelector("#detail").append(card);
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    let quantity = 1;
    if (!grid) quantity = Number(form.querySelector("input").value);
    addBook(book, quantity);
  };
}

async function loadBooks() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (grid) {
      document.querySelector("#size").textContent = data.length + " books to discover";
      data.forEach(showBook);
    } else {
      const book = data.find((book) => book.id === id);
      if (book) showBook(book);
      else message.textContent = "Book not found.";
    }
  } catch {
    message.textContent = "Could not load books. Please reload the page.";
  }
}
loadBooks();

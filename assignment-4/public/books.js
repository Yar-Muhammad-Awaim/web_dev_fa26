const grid = document.querySelector("#grid");
const detail = document.querySelector("#detail");
const id = Number(new URLSearchParams(location.search).get("id") ?? 1);

function bookCard(book, isDetail = false) {
  const card = document.createElement("article");
  card.className = "book-card";
  card.innerHTML = `
    <a class="book-image"><img width="150" height="210" alt=""></a>
    <div class="book-content">
      <p class="book-category"></p>
      ${isDetail ? '<h1 class="book-title"></h1>' : '<h3 class="book-title"><a></a></h3>'}
      <p class="author"></p>
      ${isDetail ? '<p class="description"></p>' : ''}
      <p class="price"></p>
      <form>
        ${isDetail ? '<label>Quantity<input type="number" min="1" max="99" value="1" required></label>' : ''}
        <button>Add to Cart</button>
      </form>
    </div>`;

  const url = `product.html?id=${encodeURIComponent(book.id)}`;
  card.querySelector(".book-image").href = url;
  const image = card.querySelector("img");
  image.src = `images/${encodeURIComponent(book.image)}`;
  image.alt = `${book.title} cover`;
  const title = card.querySelector(isDetail ? ".book-title" : ".book-title a");
  title.textContent = book.title;
  if (isDetail) card.querySelector(".description").textContent = book.description;
  else title.href = url;
  card.querySelector(".book-category").textContent = book.category;
  card.querySelector(".author").textContent = book.author;
  card.querySelector(".price").textContent = formatPrice(book.price);

  const form = card.querySelector("form");
  form.querySelector("button").setAttribute("aria-label", `Add to Cart: ${book.title}`);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addBook(book, isDetail ? form.querySelector("input").valueAsNumber : 1);
  });
  return card;
}

function setupCatalogue(books) {
  const controls = document.querySelector("#catalogue-controls");
  const search = document.querySelector("#search");
  const category = document.querySelector("#category");
  const sort = document.querySelector("#sort");
  const size = document.querySelector("#size");
  const note = document.querySelector("#catalogue-note");
  const categories = [...new Set(books.map((book) => book.category))].sort();
  category.append(...categories.map((name) => new Option(name, name)));

  function renderCatalogue() {
    const query = search.value.trim().toLowerCase();
    const matches = books.filter((book) =>
      (!category.value || book.category === category.value) &&
      `${book.title} ${book.author}`.toLowerCase().includes(query),
    );
    if (sort.value === "price-low") matches.sort((a, b) => a.price - b.price);
    if (sort.value === "price-high") matches.sort((a, b) => b.price - a.price);
    if (sort.value === "title") matches.sort((a, b) => a.title.localeCompare(b.title));
    grid.replaceChildren(...matches.map((book) => bookCard(book)));
    size.textContent = `${matches.length} of ${books.length} books`;
    note.hidden = matches.length > 0;
    note.textContent = "No matching books. Try another title, author, or category.";
  }

  search.addEventListener("input", renderCatalogue);
  category.addEventListener("change", renderCatalogue);
  sort.addEventListener("change", renderCatalogue);
  for (const link of document.querySelectorAll("[data-category]")) {
    link.addEventListener("click", () => {
      search.value = "";
      category.value = link.dataset.category;
      renderCatalogue();
    });
  }
  controls.hidden = false;
  renderCatalogue();
}

async function loadBooks() {
  const status = grid ? document.querySelector("#size") : detail.querySelector("[role=status]");
  try {
    const response = await fetch(grid ? "/api/products" : `/api/products/${id}`);
    if (response.status === 404 && detail) {
      status.textContent = "Book not found.";
      return;
    }
    if (!response.ok) throw new Error("Catalogue unavailable");
    const data = await response.json();
    if (grid) {
      setupCatalogue(data);
      return;
    }

    document.title = `${data.title} — Book Corner`;
    detail.replaceChildren(bookCard(data, true));
  } catch {
    status.textContent = "Could not load books. Please reload the page.";
  }
}

loadBooks();

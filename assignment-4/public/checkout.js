const form = document.querySelector("#checkout");
const error = document.querySelector("#error");
const items = document.querySelector("#items");
const total = document.querySelector("#total");
const rules = {
  fullName: [(value) => value.length >= 2 && value.length <= 120, "Enter your full name."],
  email: [(value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254, "Enter a valid email address."],
  phone: [(value) => /^(0|\+92)3\d{9}$/.test(value), "Use 03001234567 or +923001234567."],
  address: [(value) => value.length >= 5 && value.length <= 500, "Enter your delivery address."],
};

function renderTotals() {
  updateCart();
  const amount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  total.textContent = `Subtotal · ${formatPrice(amount)}`;
}

function cartRow(item) {
  const row = document.createElement("article");
  row.className = "row";
  row.innerHTML = `
    <div class="cart-book"><a></a><small></small></div>
    <label>Qty<input type="number" min="1" max="99" required></label>
    <strong></strong>
    <button type="button">Remove</button>`;
  const title = row.querySelector("a");
  title.href = `product.html?id=${encodeURIComponent(item.id)}`;
  title.textContent = item.title;
  row.querySelector("small").textContent = `${formatPrice(item.price)} each`;
  const lineTotal = row.querySelector("strong");
  lineTotal.textContent = formatPrice(item.price * item.quantity);
  const input = row.querySelector("input");
  input.value = item.quantity;
  input.setAttribute("aria-label", `Quantity for ${item.title}`);
  input.addEventListener("change", () => {
    if (input.checkValidity()) item.quantity = input.valueAsNumber;
    else input.value = item.quantity;
    lineTotal.textContent = formatPrice(item.price * item.quantity);
    renderTotals();
  });
  const remove = row.querySelector("button");
  remove.setAttribute("aria-label", `Remove ${item.title}`);
  remove.addEventListener("click", () => {
    cart = cart.filter((book) => book.id !== item.id);
    renderCart();
    (items.querySelector("button") ?? document.querySelector(".cart-panel > a")).focus();
  });
  return row;
}

function renderCart() {
  form.hidden = cart.length === 0;
  items.replaceChildren(...cart.map(cartRow));
  if (!cart.length) items.textContent = "Your cart is empty.";
  renderTotals();
}

function validateField(name) {
  const input = form.elements[name];
  const value = input.value.trim();
  const [isValid, explanation] = rules[name];
  const valid = isValid(value);
  input.setAttribute("aria-invalid", String(!valid));
  document.querySelector(`#${name}-error`).textContent = valid ? "" : explanation;
  return valid;
}

form.addEventListener("input", (event) => {
  error.textContent = "";
  if (event.target.getAttribute("aria-invalid") === "true") validateField(event.target.name);
});
let submitting = false;
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitting || !cart.length) return;
  error.textContent = "";
  const invalid = Object.keys(rules).filter((name) => !validateField(name));
  if (invalid.length) {
    form.elements[invalid[0]].focus();
    return;
  }
  const details = Object.fromEntries(
    Object.keys(rules).map((name) => [name, form.elements[name].value.trim()]),
  );
  const orderItems = cart.map(({ id, quantity }) => ({ id, quantity }));
  const controls = [...form.elements, ...items.querySelectorAll("button, input")];
  submitting = true;
  controls.forEach((control) => { control.disabled = true; });
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ details, items: orderItems }),
    });
    if (response.status === 401) {
      document.querySelector("#checkout-account").hidden = false;
    }
    const result = await response.json();
    if (!response.ok) {
      error.textContent = result.error;
      return;
    }
    cart = [];
    form.reset();
    renderCart();
    message.textContent = `Order placed · ${formatPrice(result.total)} · Reference ${result.orderId}`;
  } catch {
    error.textContent = "Could not confirm your order. Check your connection.";
  } finally {
    submitting = false;
    controls.forEach((control) => { control.disabled = false; });
  }
});

renderCart();

const form = document.querySelector("#checkout");
const error = document.querySelector("#error");
const items = document.querySelector("#items");

function renderCart() {
  updateCart();
  form.hidden = cart.length === 0;
  items.innerHTML = "";
  if (!cart.length) items.textContent = "Your cart is empty.";
  for (const item of cart) {
    const row = document.createElement("article");
    row.className = "row";
    row.innerHTML =
      '<strong></strong><label>Quantity<input type="number" min="1" max="99" required></label><span></span><button>Remove</button>';
    row.querySelector("strong").textContent = item.title;
    row.querySelector("span").textContent = "Rs. " + item.price * item.quantity;
    const input = row.querySelector("input");
    input.value = item.quantity;
    input.onchange = () => {
      if (input.checkValidity()) item.quantity = Number(input.value);
      renderCart();
    };
    row.querySelector("button").onclick = () => {
      cart = cart.filter((book) => book.id !== item.id);
      renderCart();
    };
    items.append(row);
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector("#total").textContent = "Total Rs. " + total;
}
renderCart();
form.oninput = () => {
  error.textContent = "";
};
form.onsubmit = async (event) => {
  event.preventDefault();
  const details = {
    fullName: form.elements.fullName.value.trim(),
    email: form.elements.email.value.trim(),
    phone: form.elements.phone.value.trim(),
    address: form.elements.address.value.trim(),
  };
  const errors = [];
  if (details.fullName.length < 2) errors.push("Enter your full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email))
    errors.push("Enter a valid email address.");
  if (!/^(0|\+92)3\d{9}$/.test(details.phone))
    errors.push("Use a mobile number like 03001234567.");
  if (details.address.length < 5) errors.push("Enter a delivery address.");
  error.textContent = errors.join(" ");
  if (errors.length) return;
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    // The server looks up prices using these book IDs.
    const orderItems = cart.map(function (item) {
      return { id: item.id, quantity: item.quantity };
    });
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ details, items: orderItems }),
    });
    if (response.status === 401) {
      location.href = "login.html";
      return;
    }
    const result = await response.json();
    if (!response.ok) {
      error.textContent = result.error;
      return;
    }
    message.textContent = "Order placed. Total Rs. " + result.total;
    cart = [];
    renderCart();
  } catch {
    error.textContent = "Could not confirm your order. Check your connection.";
  } finally {
    button.disabled = false;
  }
};

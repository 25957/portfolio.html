(function () {
  "use strict";

  /*
   * SOKHULU CHECKOUT PREVIEW
   *
   * Delivery:
   *   Durban: R80 per cart
   *   Outside Durban: R120 per cart
   *
   * This preview does not process payments, create accounts,
   * transmit delivery details, or save orders.
   *
   * The prices below match the example catalogue in index (3).html.
   * Confirm or replace the sample products and prices before launch.
   */

  const PRODUCTS = {
    "midnight-oud":    { name: "Midnight Oud",    cents: 24900 },
    "coastal-vetiver": { name: "Coastal Vetiver", cents: 21900 },
    "amber-court":     { name: "Amber Court",     cents: 23500 },
    "cedar-smoke":     { name: "Cedar & Smoke",   cents: 22900 },
    "rose-gold-hour":  { name: "Rose Gold Hour",  cents: 23900 },
    "vanilla-bloom":   { name: "Vanilla Bloom",   cents: 19900 },
    "jasmine-noir":    { name: "Jasmine Noir",    cents: 22900 },
    "peony-rain":      { name: "Peony Rain",      cents: 19900 },
    "velvet-fig":      { name: "Velvet Fig",      cents: 21500 },
    "desert-bloom":    { name: "Desert Bloom",    cents: 20900 },
    "saffron-silk":    { name: "Saffron Silk",    cents: 24500 },
    "honey-tobacco":   { name: "Honey Tobacco",    cents: 23900 }
  };

  const DELIVERY = {
    durban: 8000,
    outside: 12000
  };

  const BAG_KEY = "sokhuluBag_v1";
  const oldCheckout = document.getElementById("checkout");

  if (!oldCheckout) {
    console.error("Checkout preview: checkout button not found.");
    return;
  }

  function money(cents) {
    return "R" + (cents / 100).toFixed(2);
  }

  function getItems() {
    let bag;

    try {
      bag = JSON.parse(localStorage.getItem(BAG_KEY) || "{}");
    } catch (error) {
      throw new Error("The bag could not be read.");
    }

    if (!bag || typeof bag !== "object" || Array.isArray(bag)) {
      throw new Error("The bag contains invalid data.");
    }

    const items = [];

    for (const [id, rawQuantity] of Object.entries(bag)) {
      const product = PRODUCTS[id];
      const quantity = Number(rawQuantity);

      if (
        !product ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        throw new Error(
          "The bag contains an unrecognised product or quantity. " +
          "Please update the bag before continuing."
        );
      }

      items.push({
        name: product.name,
        quantity: quantity,
        lineCents: product.cents * quantity
      });
    }

    if (items.length === 0) {
      throw new Error("Your bag is empty.");
    }

    return items;
  }

  const style = document.createElement("style");
  style.textContent = `
    .checkout-preview-dialog {
      width: min(580px, calc(100% - 24px));
      max-height: min(90vh, 900px);
      max-height: min(90dvh, 900px);
      padding: 0;
      border: 1px solid #e2d7c5;
      border-radius: 20px;
      color: #1c1713;
      background: #fffdf8;
      box-shadow: 0 30px 80px rgba(0, 0, 0, .35);
      overflow: auto;
    }

    .checkout-preview-dialog::backdrop {
      background: rgba(20, 15, 11, .65);
    }

    .checkout-preview-wrap {
      padding: 22px;
    }

    .checkout-preview-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 16px;
    }

    .checkout-preview-head h2 {
      margin: 0;
      font-size: 30px;
    }

    .checkout-preview-close {
      min-width: 40px;
      min-height: 40px;
      border: 1px solid #e2d7c5;
      border-radius: 50%;
      font-size: 18px;
    }

    .checkout-preview-note {
      margin-bottom: 16px;
      padding: 12px;
      border: 1px solid #e2d7c5;
      border-radius: 10px;
      background: #f7f1e7;
      font-size: 13px;
    }

    .checkout-preview-items {
      display: grid;
      gap: 8px;
      margin: 0 0 16px;
      padding: 0;
      list-style: none;
    }

    .checkout-preview-items li,
    .checkout-preview-total-row {
      display: flex;
      justify-content: space-between;
      gap: 15px;
    }

    .checkout-preview-form {
      display: grid;
      gap: 12px;
    }

    .checkout-preview-form label {
      display: grid;
      gap: 5px;
      font-size: 13px;
      font-weight: 600;
    }

    .checkout-preview-form input,
    .checkout-preview-form select {
      width: 100%;
      padding: 11px;
      border: 1px solid #d7cbb9;
      border-radius: 8px;
      background: #fff;
      color: #1c1713;
      font: inherit;
      font-weight: 400;
    }

    .checkout-preview-totals {
      display: grid;
      gap: 8px;
      padding: 14px 0;
      border-top: 1px solid #e2d7c5;
      border-bottom: 1px solid #e2d7c5;
    }

    .checkout-preview-total-row.grand {
      font-size: 17px;
      font-weight: 700;
    }

    .checkout-preview-disabled {
      width: 100%;
      padding: 13px;
      border: 0;
      border-radius: 999px;
      background: #cfc7bc;
      color: #4e4740;
      font: inherit;
      font-weight: 700;
      cursor: not-allowed;
    }

    @media (max-width: 480px) {
      .checkout-preview-wrap {
        padding: 17px;
      }
    }
  `;
  document.head.appendChild(style);

  const dialog = document.createElement("dialog");
  dialog.className = "checkout-preview-dialog";
  dialog.setAttribute("aria-labelledby", "checkout-preview-title");

  dialog.innerHTML = `
    <div class="checkout-preview-wrap">
      <div class="checkout-preview-head">
        <div>
          <span class="eyebrow">Sokhulu Perfumes</span>
          <h2 id="checkout-preview-title">Delivery preview</h2>
        </div>
        <button class="checkout-preview-close" type="button"
          aria-label="Close delivery preview">×</button>
      </div>

      <p class="checkout-preview-note">
        Preview only: payments and customer accounts are not connected.
        Nothing entered here will place an order.
      </p>

      <ul class="checkout-preview-items" aria-label="Items in your bag"></ul>

      <form class="checkout-preview-form">
        <label>
          Recipient name
          <input name="recipient" type="text" autocomplete="name"
            maxlength="100" required>
        </label>

        <label>
          Phone number
          <input name="phone" type="tel" autocomplete="tel"
            maxlength="30" required>
        </label>

        <label>
          Street address
          <input name="address" type="text" autocomplete="street-address"
            maxlength="200" required>
        </label>

        <label>
          Town or city
          <input name="city" type="text" autocomplete="address-level2"
            maxlength="100" required>
        </label>

        <label>
          Postal code
          <input name="postalCode" type="text" autocomplete="postal-code"
            maxlength="12" required>
        </label>

        <label>
          Delivery area
          <select name="area" required>
            <option value="">Select an area</option>
            <option value="durban">Durban — R80 per cart</option>
            <option value="outside">Outside Durban — R120 per cart</option>
          </select>
        </label>

        <div class="checkout-preview-totals" aria-live="polite">
          <div class="checkout-preview-total-row">
            <span>Products</span>
            <span data-total="subtotal">R0.00</span>
          </div>
          <div class="checkout-preview-total-row">
            <span>Delivery</span>
            <span data-total="delivery">Select an area</span>
          </div>
          <div class="checkout-preview-total-row grand">
            <span>Estimated total</span>
            <span data-total="grand">Select an area</span>
          </div>
        </div>

        <button class="checkout-preview-disabled" type="button" disabled>
          PayFast payment not connected
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(dialog);

  const form = dialog.querySelector("form");
  const itemsList = dialog.querySelector(".checkout-preview-items");
  const areaSelect = form.elements.area;
  const closeButton = dialog.querySelector(".checkout-preview-close");
  const subtotalOutput = dialog.querySelector('[data-total="subtotal"]');
  const deliveryOutput = dialog.querySelector('[data-total="delivery"]');
  const grandOutput = dialog.querySelector('[data-total="grand"]');

  let subtotalCents = 0;

  function updateTotals() {
    const area = areaSelect.value;
    subtotalOutput.textContent = money(subtotalCents);

    if (!Object.prototype.hasOwnProperty.call(DELIVERY, area)) {
      deliveryOutput.textContent = "Select an area";
      grandOutput.textContent = "Select an area";
      return;
    }

    const deliveryCents = DELIVERY[area];
    deliveryOutput.textContent = money(deliveryCents);
    grandOutput.textContent = money(subtotalCents + deliveryCents);
  }

  function renderItems() {
    const items = getItems();
    itemsList.replaceChildren();
    subtotalCents = 0;

    for (const item of items) {
      subtotalCents += item.lineCents;

      const row = document.createElement("li");
      const description = document.createElement("span");
      const price = document.createElement("span");

      description.textContent = item.name + " × " + item.quantity;
      price.textContent = money(item.lineCents);

      row.append(description, price);
      itemsList.appendChild(row);
    }

    updateTotals();
  }

  function openPreview() {
    areaSelect.value = "";

    try {
      renderItems();
    } catch (error) {
      window.alert(error.message);
      return;
    }

    if (typeof dialog.showModal !== "function") {
      window.alert(
        "This browser cannot open the checkout preview. " +
        "Please use an up-to-date browser."
      );
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
      closeButton.focus();
    }
  }

  function closePreview() {
    if (dialog.open) dialog.close();
  }

  const checkoutButton = document.createElement("button");
  checkoutButton.type = "button";
  checkoutButton.id = "checkout";
  checkoutButton.className = "btn btn-dark";
  checkoutButton.textContent = "Preview delivery checkout";
  checkoutButton.addEventListener("click", openPreview);
  oldCheckout.replaceWith(checkoutButton);

  const bagHint = document.querySelector("#bagFoot .hint");
  if (bagHint) {
    bagHint.textContent =
      "Delivery preview: R80 in Durban or R120 outside Durban per cart.";
  }

  const productWhatsApp = document.getElementById("dWa");
  if (productWhatsApp) productWhatsApp.hidden = true;

  closeButton.addEventListener("click", closePreview);
  areaSelect.addEventListener("change", updateTotals);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closePreview();
  });
})();

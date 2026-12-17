const products = [
  {
    id: 'crispy-chicken', name: 'Hot & Crispy Chicken', category: 'chicken', categoryLabel: 'CHICKEN', price: 199,
    description: 'The classic crunch, golden and full of flavour.', tag: 'BESTSELLER',
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'zinger-burger', name: 'Zinger Burger', category: 'burgers', categoryLabel: 'BURGERS', price: 189,
    description: 'A crispy chicken fillet with a whole lot of attitude.', tag: 'FAN FAVOURITE',
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'smoky-red', name: 'Smoky Red Chicken', category: 'chicken', categoryLabel: 'CHICKEN', price: 209,
    description: 'Bold flavour, a little heat, and plenty of crunch.', tag: 'SPICY PICK',
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'family-bucket', name: 'Family Feast Bucket', category: 'buckets', categoryLabel: 'BUCKETS', price: 699,
    description: 'A table full of crispy goodness made for sharing.', tag: 'MADE TO SHARE',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'chicken-popcorn', name: 'Chicken Popcorn', category: 'chicken', categoryLabel: 'CHICKEN', price: 149,
    description: 'Little bites. Big crunch. Impossible to share.', tag: '',
    image: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'crispy-strips', name: 'Peri Peri Strips', category: 'chicken', categoryLabel: 'CHICKEN', price: 179,
    description: 'Tender chicken strips with a fiery peri peri kick.', tag: 'A LITTLE HEAT',
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'fries', name: 'Signature Fries', category: 'sides', categoryLabel: 'SIDES & DRINKS', price: 99,
    description: 'Golden, crispy, and always a good idea.', tag: '',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=760&q=82'
  },
  {
    id: 'pepsi', name: 'Chilled Pepsi', category: 'sides', categoryLabel: 'SIDES & DRINKS', price: 60,
    description: 'An ice-cold sip to go with all that crunch.', tag: '',
    image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=760&q=82'
  }
];

const state = { category: 'all', search: '', cart: new Map() };
const productGrid = document.getElementById('productGrid');
const emptyState = document.getElementById('emptyState');
const categoryList = document.getElementById('categoryList');
const menuSearch = document.getElementById('menuSearch');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartSubtotal = document.getElementById('cartSubtotal');
const drawerBottom = document.getElementById('drawerBottom');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const checkoutModal = document.getElementById('checkoutModal');
const toast = document.getElementById('toast');
let toastTimer;

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function renderProducts() {
  const filtered = products.filter((item) => {
    const matchesCategory = state.category === 'all' || item.category === state.category;
    const haystack = `${item.name} ${item.description} ${item.categoryLabel}`.toLowerCase();
    return matchesCategory && haystack.includes(state.search.toLowerCase());
  });

  productGrid.innerHTML = filtered.map((item) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        ${item.tag ? `<span class="product-tag">${item.tag}</span>` : ''}
      </div>
      <div class="product-info">
        <span class="product-category">${item.categoryLabel}</span>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="product-bottom">
          <span class="product-price">${money(item.price)}</span>
          <button class="add-button" type="button" data-add="${item.id}" aria-label="Add ${item.name} to basket">Add <span>+</span></button>
        </div>
      </div>
    </article>
  `).join('');
  emptyState.hidden = filtered.length !== 0;
  productGrid.hidden = filtered.length === 0;
}

function getCartQuantity() {
  return [...state.cart.values()].reduce((sum, quantity) => sum + quantity, 0);
}

function getSubtotal() {
  return [...state.cart.entries()].reduce((sum, [id, quantity]) => {
    const item = products.find((product) => product.id === id);
    return sum + (item ? item.price * quantity : 0);
  }, 0);
}

function renderCart() {
  const quantity = getCartQuantity();
  cartCount.textContent = quantity;
  cartCount.setAttribute('aria-label', `${quantity} items in basket`);
  drawerBottom.hidden = quantity === 0;
  if (quantity === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span class="empty-bag">▱</span>
        <h3>Your basket is taking a break.</h3>
        <p>Add something delicious from the menu.</p>
        <button class="primary-button" id="browseMenu" type="button">Browse menu <span>↗</span></button>
      </div>`;
    cartSubtotal.textContent = money(0);
    return;
  }

  cartItems.innerHTML = [...state.cart.entries()].map(([id, itemQuantity]) => {
    const item = products.find((product) => product.id === id);
    if (!item) return '';
    return `
      <article class="cart-item">
        <img src="${item.image}" alt="" />
        <div>
          <h4>${item.name}</h4>
          <span class="item-price">${money(item.price)} each</span>
          <div class="quantity-control" aria-label="Quantity for ${item.name}">
            <button type="button" data-quantity="${id}" data-change="-1" aria-label="Remove one ${item.name}">−</button>
            <span>${itemQuantity}</span>
            <button type="button" data-quantity="${id}" data-change="1" aria-label="Add one ${item.name}">+</button>
          </div>
        </div>
        <strong class="cart-line-total">${money(item.price * itemQuantity)}</strong>
      </article>`;
  }).join('');
  cartSubtotal.textContent = money(getSubtotal());
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function openCart() {
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('visible'));
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  document.getElementById('closeCart').focus();
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  overlay.classList.remove('visible');
  setTimeout(() => { if (!cartDrawer.classList.contains('open')) overlay.hidden = true; }, 250);
  document.body.classList.remove('no-scroll');
}

function openCheckout() {
  closeCart();
  checkoutModal.hidden = false;
  document.body.classList.add('no-scroll');
  document.getElementById('customerName').focus();
}

function closeCheckout() {
  checkoutModal.hidden = true;
  document.body.classList.remove('no-scroll');
}

categoryList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  state.category = button.dataset.category;
  categoryList.querySelectorAll('.category-chip').forEach((chip) => chip.classList.toggle('active', chip === button));
  renderProducts();
});

menuSearch.addEventListener('input', () => {
  state.search = menuSearch.value.trim();
  renderProducts();
});

document.addEventListener('click', (event) => {
  const addButton = event.target.closest('[data-add]');
  if (addButton) {
    const id = addButton.dataset.add;
    state.cart.set(id, (state.cart.get(id) || 0) + 1);
    renderCart();
    const item = products.find((product) => product.id === id);
    showToast(`${item.name} added to your basket`);
  }

  const quantityButton = event.target.closest('[data-quantity]');
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const next = (state.cart.get(id) || 0) + Number(quantityButton.dataset.change);
    if (next <= 0) state.cart.delete(id);
    else state.cart.set(id, next);
    renderCart();
  }

  if (event.target.closest('#browseMenu')) {
    closeCart();
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
  }
});

document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
document.getElementById('checkoutButton').addEventListener('click', openCheckout);
document.getElementById('closeCheckout').addEventListener('click', closeCheckout);
checkoutModal.addEventListener('click', (event) => { if (event.target === checkoutModal) closeCheckout(); });

document.getElementById('checkoutForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const customerName = String(formData.get('name')).trim();
  const orderType = String(formData.get('orderType'));
  const total = getSubtotal();
  closeCheckout();
  state.cart.clear();
  renderCart();
  event.currentTarget.reset();
  showToast(`Thanks, ${customerName}! Demo ${orderType.toLowerCase()} order · ${money(total)}`);
});

document.getElementById('locationButton').addEventListener('click', () => {
  showToast('Location selection is a demo feature.');
});

const mobileMenuButton = document.getElementById('mobileMenuButton');
const mainNav = document.getElementById('mainNav');
mobileMenuButton.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  mobileMenuButton.setAttribute('aria-expanded', String(isOpen));
});
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  mobileMenuButton.setAttribute('aria-expanded', 'false');
}));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!checkoutModal.hidden) closeCheckout();
    if (cartDrawer.classList.contains('open')) closeCart();
    mainNav.classList.remove('open');
    mobileMenuButton.setAttribute('aria-expanded', 'false');
  }
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    menuSearch.focus();
  }
});

renderProducts();
renderCart();

// Sample products data
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 99.99,
        category: "electronics",
        image: "image/Wireless Headphones.jpg",
        description: "High-quality wireless headphones with noise cancellation."
    },
    {
        id: 2,
        name: "Smartphone Case",
        price: 19.99,
        category: "electronics",
        image: "image/Smartphone Case.jfif",
        description: "Protective case for your smartphone."
    },
    {
        id: 3,
        name: "T-Shirt",
        price: 14.99,
        category: "clothing",
        image: "image/T-Shirt.jfif",
        description: "Comfortable cotton t-shirt."
    },
    {
        id: 4,
        name: "JavaScript Book",
        price: 29.99,
        category: "books",
        image: "image/JavaScript Book.jfif",
        description: "Learn JavaScript from scratch."
    },
    {
        id: 5,
        name: "Garden Tools Set",
        price: 49.99,
        category: "home",
        image: "image/Garden Tools Se.jfif",
        description: "Complete set of gardening tools."
    },
    {
        id: 6,
        name: "Laptop Stand",
        price: 39.99,
        category: "electronics",
        image: "image/Laptop Stand.jfif",
        description: "Adjustable laptop stand for better ergonomics."
    },
    {
        id: 7,
        name: "Coffee Mug",
        price: 9.99,
        category: "home",
        image: "image/Coffee Mug.jfif",
        description: "Ceramic coffee mug with fun design."
    },
    {
        id: 8,
        name: "Running Shoes",
        price: 79.99,
        category: "clothing",
        image: "image/Running Shoes.jfif",
        description: "Comfortable running shoes for all terrains."
    }
];

const themes = {
    default: {
        primaryBg: '#f4f4f4',
        headerBg: '#2c3e50',
        primaryColor: '#3498db',
        successColor: '#27ae60',
        dangerColor: '#e74c3c',
        warningColor: '#f39c12',
        textColor: '#333',
        cardBg: 'white',
        primaryHover: '#2980b9',
        successHover: '#229954',
        dangerHover: '#c0392b',
        warningHover: '#e67e22'
    },
    green: {
        primaryBg: '#f0f8f0',
        headerBg: '#2d5016',
        primaryColor: '#27ae60',
        successColor: '#27ae60',
        dangerColor: '#e74c3c',
        warningColor: '#f39c12',
        textColor: '#333',
        cardBg: 'white',
        primaryHover: '#229954',
        successHover: '#229954',
        dangerHover: '#c0392b',
        warningHover: '#e67e22'
    },
    dark: {
        primaryBg: '#1a1a1a',
        headerBg: '#333',
        primaryColor: '#555',
        successColor: '#4caf50',
        dangerColor: '#f44336',
        warningColor: '#ff9800',
        textColor: '#fff',
        cardBg: '#2a2a2a',
        primaryHover: '#666',
        successHover: '#66bb6a',
        dangerHover: '#ef5350',
        warningHover: '#ffb74d'
    }
};

// Global variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentCategory = 'all';
let currentSearch = '';

// DOM elements
const productGrid = document.getElementById('product-grid');
const cartCount = document.getElementById('cart-count');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const categoryCards = document.querySelectorAll('.category-card');
const homeLink = document.getElementById('home-link');
const productsLink = document.getElementById('products-link');
const cartLink = document.getElementById('cart-link');
const loginLink = document.getElementById('login-link');
const cartSection = document.getElementById('cart-section');
const checkoutSection = document.getElementById('checkout-section');
const loginSection = document.getElementById('login-section');
const checkoutForm = document.getElementById('checkout-form');
const loginForm = document.getElementById('login-form');
const signupBtn = document.getElementById('signup-btn');
const checkoutBtn = document.getElementById('checkout-btn');
const productModal = document.getElementById('product-modal');
const themeSelect = document.getElementById('theme-select');

// Initialize the application
function init() {
    console.log('init called');
    updateCartCount();
    if (document.getElementById('product-grid')) {
        displayProducts();
    }
    setupEventListeners();
    checkLoginStatus();
    let selectedTheme;
    if (localStorage.getItem('selectedTheme')) {
        selectedTheme = localStorage.getItem('selectedTheme');
    } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        selectedTheme = prefersDark ? 'dark' : 'default';
    }
    applyTheme(selectedTheme);
    if (themeSelect) {
        themeSelect.value = selectedTheme;
    }
    // Custom modal setup
    if (productModal) {
        productModal.querySelector('.close').addEventListener('click', hideModal);
        productModal.addEventListener('click', (e) => { if (e.target === productModal) hideModal(); });
    }
    if (document.getElementById('cart-section')) {
        updateCart();
    }
    console.log('init completed');
}

function applyTheme(themeName) {
    const theme = themes[themeName];
    if (!theme) return;
    Object.keys(theme).forEach(key => {
        const cssVar = '--' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
        document.documentElement.style.setProperty(cssVar, theme[key]);
    });
    localStorage.setItem('selectedTheme', themeName);
}

// Event listeners
function setupEventListeners() {
    console.log('setupEventListeners called');
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            currentCategory = card.dataset.category;
            displayProducts();
        });
    });

    homeLink.addEventListener('click', (e) => { e.preventDefault(); console.log('home clicked'); showHome(); });
    productsLink.addEventListener('click', (e) => { e.preventDefault(); console.log('products clicked'); showProducts(); });
    // Cart and login navigate to separate pages

    checkoutForm.addEventListener('submit', handleCheckout);
    loginForm.addEventListener('submit', handleLogin);
    signupBtn.addEventListener('click', handleSignup);
    checkoutBtn.addEventListener('click', showCheckout);

    themeSelect.addEventListener('change', (e) => { console.log('theme changed to', e.target.value); applyTheme(e.target.value); });

    // Brand button
    const brandBtn = document.getElementById('brand-btn');
    brandBtn.addEventListener('click', () => {
        showHome();
    });

    // Hamburger menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    hamburger.addEventListener('click', toggleMenu);
    hamburger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
        }
    });

    function toggleMenu() {
        navLinks.classList.toggle('open');
        hamburger.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
    }
    console.log('setupEventListeners completed');
}

// Display products
function displayProducts() {
    const filteredProducts = products.filter(product => {
        const matchesCategory = currentCategory === 'all' || product.category === currentCategory;
        const matchesSearch = product.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
                             product.description.toLowerCase().includes(currentSearch.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    productGrid.innerHTML = '';

    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productGrid.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <h5 class="product-name">${product.name}</h5>
            <p class="product-price">$${product.price.toFixed(2)}</p>
            <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
        </div>
    `;

    card.querySelector('.add-to-cart-btn').addEventListener('click', () => {
        console.log('Add to cart clicked for product', product.id);
        addToCart(product.id);
    });
    card.addEventListener('click', (e) => {
        if (!e.target.classList.contains('add-to-cart-btn')) {
            showProductDetails(product);
        }
    });

    return card;
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    updateCartCount();
    saveCart();
}

// Update cart
function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');

    cartItems.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="cart-item-info">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div>
                    <div>${item.name}</div>
                    <div>$${item.price.toFixed(2)} x ${item.quantity}</div>
                </div>
            </div>
            <button class="remove-btn" data-id="${item.id}">Remove</button>
        `;

        itemElement.querySelector('.remove-btn').addEventListener('click', () => removeFromCart(item.id));
        cartItems.appendChild(itemElement);
        total += item.price * item.quantity;
    });

    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    updateCartCount();
    saveCart();
}

// Update cart count
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = count;
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Handle search
function handleSearch() {
    currentSearch = searchInput.value.trim();
    displayProducts();
}

// Show product details
function showProductDetails(product) {
    console.log('Showing product details for product ID:', product.id);
    const productDetails = document.getElementById('product-details');
    productDetails.innerHTML = `
        <h2>${product.name}</h2>
        <img src="${product.image}" alt="${product.name}" class="img-fluid mb-3">
        <p>${product.description}</p>
        <p><strong>Price: $${product.price.toFixed(2)}</strong></p>
        <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
    `;

    productDetails.querySelector('.add-to-cart-btn').addEventListener('click', () => {
        console.log('Add to cart from modal for product', product.id);
        addToCart(product.id);
        closeModal();
    });

    showModal();
}

// Show modal
function showModal() {
    productModal.style.display = 'block';
}

// Close modal
function closeModal() {
    console.log('Closing modal');
    hideModal();
}

// Hide modal
function hideModal() {
    productModal.style.display = 'none';
}

// Set active nav link
function setActiveNav(linkId) {
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    document.getElementById(linkId).classList.add('active');
}

// Navigation functions
function showHome() {
    console.log('showing home');
    hideAllSections();
    closeModal();
    document.getElementById('hero').classList.remove('hidden');
    document.getElementById('categories').classList.remove('hidden');
    document.getElementById('products').classList.remove('hidden');
    setActiveNav('home-link');
}

function showProducts() {
    hideAllSections();
    document.getElementById('products').style.display = 'block';
    setActiveNav('products-link');
}

function showCart() {
    hideAllSections();
    cartSection.classList.remove('hidden');
    updateCart();
    setActiveNav('cart-link');
}

function showCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    hideAllSections();
    checkoutSection.classList.remove('hidden');
    // No active nav for checkout
}

function showLogin() {
    hideAllSections();
    loginSection.classList.remove('hidden');
    setActiveNav('login-link');
}

function hideAllSections() {
    console.log('hiding all sections');
    document.querySelectorAll('main > section').forEach(section => {
        section.classList.add('hidden');
    });
    cartSection.classList.add('hidden');
    checkoutSection.classList.add('hidden');
    loginSection.classList.add('hidden');
}

// Handle checkout
function handleCheckout(e) {
    e.preventDefault();

    if (!currentUser) {
        alert('Please login to place an order.');
        showLogin();
        return;
    }

    const formData = new FormData(checkoutForm);
    const order = {
        id: Date.now(),
        user: currentUser.username,
        items: cart,
        total: cart.reduce((total, item) => total + item.price * item.quantity, 0),
        date: new Date().toISOString(),
        shipping: {
            name: formData.get('name'),
            email: formData.get('email'),
            address: formData.get('address')
        }
    };

    // Save order to localStorage (in a real app, this would be sent to a server)
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    updateCart();
    updateCartCount();
    saveCart();

    alert('Order placed successfully!');
    showHome();
}

// Handle login
function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        updateLoginStatus();
        showHome();
    } else {
        alert('Invalid username or password.');
    }
}

// Handle signup
function handleSignup() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert('Please enter both username and password.');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const existingUser = users.find(u => u.username === username);

    if (existingUser) {
        alert('Username already exists.');
        return;
    }

    const newUser = { username, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    updateLoginStatus();
    showHome();
}

// Check login status
function checkLoginStatus() {
    if (currentUser) {
        updateLoginStatus();
    }
}

// Update login status
function updateLoginStatus() {
    if (currentUser) {
        loginLink.textContent = `Logout (${currentUser.username})`;
        loginLink.removeEventListener('click', showLogin);
        loginLink.addEventListener('click', handleLogout);
    } else {
        loginLink.textContent = 'Login';
        loginLink.removeEventListener('click', handleLogout);
        loginLink.addEventListener('click', showLogin);
    }
}

// Handle logout
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateLoginStatus();
    showHome();
}

// Initialize the app
init();
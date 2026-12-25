let cart = JSON.parse(localStorage.getItem('cart')) || [];
let allProducts = [];

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    updateAuthNav();

    // Only fetch grid products on pages that have #productContainer
    if (document.getElementById('productContainer')) {
        fetchProducts();
        setupCategoryFilters();
    }
    setupSearchPopup();
});

async function fetchProducts(query = '', category = '') {
    try {
        const params = new URLSearchParams();
        if (query) params.append('search', query);
        if (category) params.append('category', category);

        const url = `http://localhost:5000/api/products${params.toString() ? '?' + params.toString() : ''}`;
        const response = await fetch(url);
        const products = await response.json();

        if (!query && !category) {
            allProducts = products;
        }
        displayProducts(products);
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

function displayProducts(products) {
    const container = document.getElementById('productContainer');
    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #666; padding: 2rem;">No products found.</p>`;
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="product-card">
            <a href="product.html?id=${product.id}" style="text-decoration: none; color: inherit;">
                <img src="${product.image_url}" alt="${product.name}">
                <h3>${product.name}</h3>
            </a>
            <p class="price">₹${Number(product.price).toLocaleString('en-IN')}</p>
            <div style="display: flex; gap: 0.5rem; margin-top: 0.8rem;">
                <a href="product.html?id=${product.id}" class="btn-detail" style="flex: 1; text-align: center; padding: 0.5rem; border: 1px solid #2b6cb0; color: #2b6cb0; border-radius: 4px; text-decoration: none;">Details</a>
                <button onclick="addToCartById(${product.id})" style="flex: 1; padding: 0.5rem; background: #2b6cb0; color: white; border: none; border-radius: 4px; cursor: pointer;">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

// Safer than passing strings in onclick (avoids quote/apostrophe bugs)
function addToCartById(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;
    addToCart(product.id, product.name, product.price, product.image_url);
}

function addToCart(id, name, price, image) {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: Number(price),
            image: image,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert(`${name} added to cart!`);
}

function updateCartCount() {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartBadge = document.getElementById('cartCount');
    if (cartBadge) {
        const totalCount = currentCart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.innerText = totalCount;
    }
}

function setupCategoryFilters() {
    document.querySelectorAll('.category-card').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            const category = card.querySelector('h3')?.innerText.trim();
            fetchProducts('', category);
        });
    });
}

function setupSearchPopup() {
    const searchBox = document.querySelector('.search-box');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = searchBox?.querySelector('button');
    if (!searchInput || !searchBox) return;

    searchBox.style.position = 'relative';

    let popup = document.getElementById('searchPopup');
    if (!popup) {
        popup = document.createElement('div');
        popup.id = 'searchPopup';
        popup.style.cssText = 'position:absolute; top:100%; left:0; right:0; background:#fff; border:1px solid #ddd; border-radius:8px; box-shadow:0 8px 20px rgba(0,0,0,0.12); max-height:320px; overflow-y:auto; z-index:1000; display:none;';
        searchBox.appendChild(popup);
    }

    let debounceTimer;
    let currentController = null;

    async function runSearch(rawQuery) {
        const query = rawQuery.trim();
        if (currentController) currentController.abort();

        if (!query) {
            popup.style.display = 'none';
            displayProducts(allProducts);
            return;
        }

        currentController = new AbortController();

        try {
            const res = await fetch(
                `http://localhost:5000/api/products?search=${encodeURIComponent(query)}`,
                { signal: currentController.signal }
            );
            const matches = await res.json();
            displayProducts(matches);

            if (matches.length > 0) {
                popup.innerHTML = matches.map(p => `
                    <a href="product.html?id=${p.id}" class="search-popup-item" style="display:flex; align-items:center; gap:12px; padding:10px 14px; text-decoration:none; color:#222; border-bottom:1px solid #f0f0f0;">
                        <img src="${p.image_url}" alt="${p.name}" style="width:45px; height:45px; object-fit:contain; border-radius:4px;">
                        <div>
                            <div style="font-weight:600; font-size:0.95rem;">${p.name}</div>
                            <div style="color:#2b6cb0; font-size:0.85rem; font-weight:500;">₹${Number(p.price).toLocaleString('en-IN')} • ${p.category}</div>
                        </div>
                    </a>
                `).join('');
            } else {
                popup.innerHTML = `<div style="padding: 1rem; text-align: center; color: #777;">No matching products found for "${query}"</div>`;
            }
            popup.style.display = 'block';
        } catch (err) {
            if (err.name !== 'AbortError') console.error(err);
        }
    }

    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => runSearch(e.target.value), 200);
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(debounceTimer);
            runSearch(searchInput.value);
        }
    });

    if (searchBtn) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            clearTimeout(debounceTimer);
            runSearch(searchInput.value);
        });
    }

    document.addEventListener('click', (e) => {
        if (!searchBox.contains(e.target)) {
            popup.style.display = 'none';
        }
    });
}


function updateAuthNav() {
    const user = JSON.parse(localStorage.getItem('user'));
    const loginLink = document.querySelector('a[href="login.html"]');
    if (user && loginLink) {
        loginLink.innerHTML = `<i class="fa-solid fa-user"></i> ${user.name} (Logout)`;
        loginLink.href = '#';
        loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.reload();
        });
    }
}

if (!res.ok) {
    throw new Error('Failed to load products from server');
}

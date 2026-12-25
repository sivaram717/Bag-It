document.addEventListener('DOMContentLoaded', renderCart);

function renderCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const container = document.getElementById('cartItemsContainer');
    const totalEl = document.getElementById('cartTotal');
    const itemCountEl = document.getElementById('itemCount');

    if (!container || !totalEl) return;

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 2rem;">Your cart is currently empty.</p>';
        totalEl.innerText = '0';
        if (itemCountEl) itemCountEl.innerText = '0';
        return;
    }

    let total = 0;
    let totalItems = 0;

    container.innerHTML = cart.map((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        totalItems += item.quantity;
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 1rem; margin-bottom: 1rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div style="display: flex; align-items: center; gap: 1.5rem;">
                    <img src="${item.image || item.image_url || 'images/acer laptop front.webp'}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: contain; border-radius: 6px;">
                    <div>
                        <h4 style="margin-bottom: 0.3rem;">${item.name}</h4>
                        <p style="color: #666; font-size: 0.9rem;">Price: ₹${Number(item.price).toLocaleString('en-IN')}</p>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 1.2rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <button onclick="changeQuantity(${index}, -1)" style="width: 28px; height: 28px; border: 1px solid #ccc; background: #f7fafc; cursor: pointer;">-</button>
                        <span style="font-weight: 600; min-width: 20px; text-align: center;">${item.quantity}</span>
                        <button onclick="changeQuantity(${index}, 1)" style="width: 28px; height: 28px; border: 1px solid #ccc; background: #f7fafc; cursor: pointer;">+</button>
                    </div>
                    <p style="font-weight: 600; color: #2b6cb0; min-width: 90px; text-align: right;">₹${itemTotal.toLocaleString('en-IN')}</p>
                    <button onclick="removeFromCart(${index})" style="background: #e53e3e; color: white; border: none; padding: 0.5rem 0.9rem; border-radius: 4px; cursor: pointer;">Remove</button>
                </div>
            </div>
        `;
    }).join('');

    totalEl.innerText = total.toLocaleString('en-IN');
    if (itemCountEl) itemCountEl.innerText = totalItems;
}

function changeQuantity(index, delta) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (!cart[index]) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
}

function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
}

document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to place an order.');
        window.location.href = 'login.html';
        return;
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) return alert('Cart is empty');

    const address = document.getElementById('shippingAddress')?.value.trim();
    const phone = document.getElementById('shippingPhone')?.value.trim();
    const payment_method = document.getElementById('paymentMethod')?.value || 'Cash on Delivery';

    if (!address || !phone) {
        alert('Please enter your shipping address and phone number.');
        return;
    }

    try {
        const res = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                items: cart,
                address,
                phone,
                payment_method
            })
        });

        const data = await res.json();
        if (res.ok) {
            alert(`Order #${data.orderId} placed successfully via ${payment_method}! Total: ₹${Number(data.totalAmount).toLocaleString('en-IN')}`);
            localStorage.removeItem('cart');
            window.location.href = 'orders.html';
        } else {
            alert(data.message || 'Checkout failed');
        }
    } catch (err) {
        console.error(err);
        alert('Server error while placing order.');
    }
});
 class ShoppingCart {
    constructor() {
        this.cart = this.loadCart();
        this.shippingCost = 150.00;
        this.taxRate = 0.12;
        this.init();
    }

    init() {
        this.renderCart();
        this.updateCartCount();
    }

    loadCart() {
        const savedCart = localStorage.getItem('tuneItUpCart');
        return savedCart ? JSON.parse(savedCart) : [];
    }

    saveCart() {
        localStorage.setItem('tuneItUpCart', JSON.stringify(this.cart));
        console.log('Cart saved:', this.cart);
        
        this.updateCartCount();
        
        window.dispatchEvent(new CustomEvent('cartUpdated', { 
            detail: { cart: this.cart } 
        }));
    }

    addItem(item) {
        const existingItem = this.cart.find(cartItem => cartItem.id === item.id);
        
        if (existingItem) {
            existingItem.quantity += item.quantity || 1;
        } else {
            this.cart.push({ ...item, quantity: item.quantity || 1 });
        }
        
        this.saveCart();
        this.renderCart();
        this.showNotification('Item added to cart!');
    }

    removeItem(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
        this.renderCart();
        this.showNotification('Item removed from cart');
    }

    updateQuantity(itemId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItem(itemId);
            return;
        }

        const item = this.cart.find(cartItem => cartItem.id === itemId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
            this.renderCart();
        }
    }

    clearCart() {
        if (this.cart.length === 0) return;
        
        if (confirm('Are you sure you want to clear your cart?')) {
            this.cart = [];
            this.saveCart();
            this.renderCart();
            this.showNotification('Cart cleared');
        }
    }

    calculateSubtotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    calculateTax() {
        return this.calculateSubtotal() * this.taxRate;
    }

    calculateTotal() {
        return this.calculateSubtotal() + this.shippingCost + this.calculateTax();
    }

    updateCartCount() {
        const totalItems = this.cart.reduce((total, item) => total + item.quantity, 0);
        const cartCountElement = document.getElementById('cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
        
        const cartBadges = document.querySelectorAll('.cart-badge');
        cartBadges.forEach(badge => {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'inline' : 'none';
        });
    }

    renderCart() {
        const cartItemsContainer = document.getElementById('cart-items');
        const emptyCart = document.getElementById('empty-cart');
        const cartSummary = document.getElementById('cart-summary');

        if (!cartItemsContainer) return; // Not on cart page

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = '';
            emptyCart.style.display = 'block';
            cartSummary.style.display = 'none';
            return;
        }

        emptyCart.style.display = 'none';
        cartSummary.style.display = 'block';

        cartItemsContainer.innerHTML = this.cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="item-image">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjZjBmMGYwIi8+CjxwYXRoIGQ9Ik0zMCA3MEw3MCAzME0zMCAzMEw3MCA3MCIgc3Ryb2tlPSIjY2NjY2NjIiBzdHJva2Utd2lkdGg9IjIiLz4KPHN2Zz4K'">
                </div>
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p class="item-brand">${item.brand || 'Generic'}</p>
                    <p class="item-price">₱${item.price.toLocaleString()}</p>
                </div>
                <div class="item-controls">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="qty-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="item-total">₱${(item.price * item.quantity).toLocaleString()}</div>
                    <button class="remove-btn" onclick="cart.removeItem('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        this.updateSummary();
    }

    updateSummary() {
        const subtotal = this.calculateSubtotal();
        const tax = this.calculateTax();
        const total = this.calculateTotal();

        const subtotalElement = document.getElementById('subtotal');
        const taxElement = document.getElementById('tax');
        const totalElement = document.getElementById('total');
        const shippingElement = document.getElementById('shipping');

        if (subtotalElement) subtotalElement.textContent = `₱${subtotal.toLocaleString()}`;
        if (taxElement) taxElement.textContent = `₱${tax.toLocaleString()}`;
        if (totalElement) totalElement.textContent = `₱${total.toLocaleString()}`;
        
        const shipping = this.cart.length > 0 ? this.shippingCost : 0;
        if (shippingElement) shippingElement.textContent = `₱${shipping.toLocaleString()}`;
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 12px 20px;
            border-radius: 5px;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        `;

        document.body.appendChild(notification);

        setTimeout(() => notification.style.opacity = '1', 100);

        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    static getInstance() {
        if (!window.cartInstance) {
            window.cartInstance = new ShoppingCart();
        }
        return window.cartInstance;
    }
}

const cart = ShoppingCart.getInstance();


function addToCart(id, name, price, image, quantity = 1) {
    const item = {
        id: id,
        name: name,
        price: price,
        image: image,
        quantity: quantity,
        brand: extractBrandFromName(name)
    };
    
    cart.addItem(item);
}

function extractBrandFromName(name) {

    if (name.includes('RJ') || name.includes('Rj')) return 'RJ Basic Guitars';
    if (name.includes('Lazer')) return 'Lazer Music';
    if (name.includes('D&D')) return 'D&D Guitars';
    if (name.includes('Fermata') || name.includes('Hajime')) return 'Fermata Guitars';
    return 'Generic';
}


function continueShopping() {
    window.location.href = 'shop.html';
}

function clearCart() {
    cart.clearCart();
}

function checkout() {
    if (cart.cart.length === 0) {
        alert('Your cart is empty. Add some items before checkout.');
        return;
    }

    const total = cart.calculateTotal();
    const itemCount = cart.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    alert(`Proceeding to checkout...\n\nItems: ${itemCount}\nTotal: ₱${total.toLocaleString()}\n\nThis is a demo - no actual payment will be processed.`);
}

document.addEventListener('DOMContentLoaded', function() {
    const bar = document.getElementById('bar');
    const close = document.getElementById('close');
    const nav = document.getElementById('navbar');

    if (bar) {
        bar.addEventListener('click', () => {
            nav.classList.add('active');
        });
    }

    if (close) {
        close.addEventListener('click', () => {
            nav.classList.remove('active');
        });
    }


    cart.updateCartCount();
});


window.addEventListener('cartUpdated', function(event) {
    cart.updateCartCount();
});



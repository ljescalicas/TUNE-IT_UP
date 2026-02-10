var MainImg = document.getElementById("MainImg");
    var smallimg = document.getElementsByClassName("small-img");

    smallimg[0].onclick = function() {
        MainImg.src = smallimg[0].src;
    }
    smallimg[1].onclick = function() {
        MainImg.src = smallimg[1].src;
    }
    smallimg[2].onclick = function() {
        MainImg.src = smallimg[2].src;
    }
    smallimg[3].onclick = function() {
        MainImg.src = smallimg[3].src;
    }

class ShoppingCartManager {
    constructor() {
        this.cart = this.loadCart();
        this.init();
    }

    init() {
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
        this.showNotification(`${item.name} added to cart!`);
    }

    updateCartCount() {
        const totalItems = this.cart.reduce((total, item) => total + item.quantity, 0);

        const cartCountElement = document.getElementById('cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
        

        this.updateCartBadge(totalItems);
    }

    updateCartBadge(count) {
        const cartIcons = document.querySelectorAll('#navbar a[href*="cart"], #mobile a[href*="cart"]');
        
        cartIcons.forEach(cartIcon => {
            const existingBadge = cartIcon.querySelector('.cart-badge');
            if (existingBadge) {
                existingBadge.remove();
            }

            if (count > 0) {
                const badge = document.createElement('span');
                badge.className = 'cart-badge';
                badge.textContent = count;
                badge.style.cssText = `
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    background: #ff6b6b;
                    color: white;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    font-size: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                `;
                
                cartIcon.style.position = 'relative';
                cartIcon.appendChild(badge);
            }
        });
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
            max-width: 300px;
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
}


const cartManager = new ShoppingCartManager();


function addToCart(id, name, price, image, quantity = 1) {
    const item = {
        id: id,
        name: name,
        price: price,
        image: image,
        quantity: quantity,
        brand: extractBrandFromName(name)
    };
    
    cartManager.addItem(item);
}

function extractBrandFromName(name) {

    if (name.includes('RJ') || name.includes('Rj')) return 'RJ Basic Guitars';
    if (name.includes('Lazer')) return 'Lazer Music';
    if (name.includes('D&D')) return 'D&D Guitars';
    if (name.includes('Fermata') || name.includes('Hajime')) return 'Fermata Guitars';
    return 'Generic';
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

    cartManager.updateCartCount();
});


window.addEventListener('cartUpdated', function(event) {
    cartManager.updateCartCount();
});

document.addEventListener('click', function(e) {
    if (e.target.closest('.cart-btn')) {
        const button = e.target.closest('.cart-btn');
        

        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = 'scale(1)';
        }, 150);
    }
});
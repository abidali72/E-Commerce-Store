// Main Application JavaScript
class LuxeStore {
  constructor() {
    this.cart = [];
    this.products = [
      { id: 1, name: 'Chronos Elite Watch', price: 299, originalPrice: 399, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', category: 'Accessories' },
      { id: 2, name: 'Sonic Pro Headphones', price: 349, originalPrice: 499, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', category: 'Audio' },
      { id: 3, name: 'Lumina X1 Camera', price: 599, image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop', category: 'Photography' },
      { id: 4, name: 'Air Max Elite Sneakers', price: 189, originalPrice: 249, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', category: 'Footwear' }
    ];
    this.init();
  }

  init() {
    this.initGSAP();
    this.initHeader();
    this.initCart();
    this.initSearch();
    this.initNewsletter();
    this.initScrollAnimations();
    this.initProductCards();
    this.loadCartFromStorage();
  }

  // GSAP Animations
  initGSAP() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero animations
    const heroTimeline = gsap.timeline({ delay: 0.5 });

    heroTimeline
      .from('.hero-badge', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' })
      .from('.title-line', { y: 100, opacity: 0, duration: 1, stagger: 0.2, ease: 'power3.out' }, '-=0.4')
      .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .from('.hero-cta', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .from('.hero-stats .stat', { y: 30, opacity: 0, duration: 0.6, stagger: 0.2, ease: 'power3.out' }, '-=0.4')
      .from('.scroll-indicator', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.2');
  }

  // Header
  initHeader() {
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    // Scroll effect
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });

    // Mobile menu toggle
    if (menuToggle && navLinks) {
      menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
      });

      // Close menu when clicking a link
      navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          menuToggle.classList.remove('active');
          navLinks.classList.remove('active');
        });
      });
    }
  }

  // Cart
  initCart() {
    const cartBtn = document.getElementById('cartBtn');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const closeCart = document.getElementById('closeCart');

    if (cartBtn && cartDrawer) {
      cartBtn.addEventListener('click', () => this.openCart());
      closeCart?.addEventListener('click', () => this.closeCart());
      cartOverlay?.addEventListener('click', () => this.closeCart());
    }

    // Add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = parseInt(e.currentTarget.dataset.productId);
        this.addToCart(productId);
      });
    });
  }

  openCart() {
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    cartDrawer?.classList.add('active');
    cartOverlay?.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeCart() {
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    cartDrawer?.classList.remove('active');
    cartOverlay?.classList.remove('active');
    document.body.style.overflow = '';
  }

  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = this.cart.find(item => item.id === productId);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cart.push({ ...product, quantity: 1 });
    }

    this.saveCartToStorage();
    this.updateCartUI();
    this.showToast('Item added to cart');
    this.openCart();
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCartToStorage();
    this.updateCartUI();
  }

  updateQuantity(productId, change) {
    const item = this.cart.find(item => item.id === productId);
    if (item) {
      item.quantity += change;
      if (item.quantity <= 0) {
        this.removeFromCart(productId);
      } else {
        this.saveCartToStorage();
        this.updateCartUI();
      }
    }
  }

  updateCartUI() {
    const cartBody = document.getElementById('cartBody');
    const cartFooter = document.getElementById('cartFooter');
    const cartCount = document.getElementById('cartCount');
    const cartSubtotal = document.getElementById('cartSubtotal');

    // Update count
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) cartCount.textContent = totalItems;

    // Update cart body
    if (cartBody) {
      if (this.cart.length === 0) {
        cartBody.innerHTML = `
          <div class="empty-cart">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
              <circle cx="8" cy="21" r="1"></circle>
              <circle cx="19" cy="21" r="1"></circle>
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
            </svg>
            <p>Your cart is empty</p>
            <a href="/shop.html" class="btn btn-primary">Start Shopping</a>
          </div>
        `;
        if (cartFooter) cartFooter.style.display = 'none';
      } else {
        cartBody.innerHTML = this.cart.map(item => `
          <div class="cart-item">
            <div class="cart-item-image">
              <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
              <div class="cart-item-name">${item.name}</div>
              <div class="cart-item-price">$${item.price}</div>
              <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="luxeStore.updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn" onclick="luxeStore.updateQuantity(${item.id}, 1)">+</button>
              </div>
              <button class="cart-item-remove" onclick="luxeStore.removeFromCart(${item.id})">Remove</button>
            </div>
          </div>
        `).join('');
        if (cartFooter) cartFooter.style.display = 'block';
      }
    }

    // Update subtotal
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (cartSubtotal) cartSubtotal.textContent = `$${subtotal}`;
  }

  saveCartToStorage() {
    localStorage.setItem('luxeCart', JSON.stringify(this.cart));
  }

  loadCartFromStorage() {
    const savedCart = localStorage.getItem('luxeCart');
    if (savedCart) {
      this.cart = JSON.parse(savedCart);
      this.updateCartUI();
    }
  }

  // Search
  initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchModal = document.getElementById('searchModal');
    const closeSearch = document.getElementById('closeSearch');

    searchBtn?.addEventListener('click', () => {
      searchModal?.classList.add('active');
    });

    closeSearch?.addEventListener('click', () => {
      searchModal?.classList.remove('active');
    });

    searchModal?.addEventListener('click', (e) => {
      if (e.target === searchModal) {
        searchModal.classList.remove('active');
      }
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchModal?.classList.remove('active');
        this.closeCart();
      }
    });
  }

  // Newsletter
  initNewsletter() {
    const form = document.getElementById('newsletterForm');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.showToast('Thank you for subscribing!');
      form.reset();
    });
  }

  // Scroll Animations
  initScrollAnimations() {
    // Animate sections on scroll
    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 80%',
          toggleActions: 'play none none none'
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      });
    });

    // Animate product cards
    gsap.utils.toArray('.product-card').forEach((card, index) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 50,
        opacity: 0,
        duration: 0.6,
        delay: index * 0.1,
        ease: 'power3.out'
      });
    });

    // Animate category cards
    gsap.utils.toArray('.category-card').forEach((card, index) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 50,
        opacity: 0,
        duration: 0.6,
        delay: index * 0.1,
        ease: 'power3.out'
      });
    });
  }

  // Product Cards
  initProductCards() {
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Toast Notification
  showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    if (toast && toastMessage) {
      toastMessage.textContent = message;
      toast.classList.add('active');

      setTimeout(() => {
        toast.classList.remove('active');
      }, 3000);
    }
  }
}

// Initialize the store
document.addEventListener('DOMContentLoaded', () => {
  window.luxeStore = new LuxeStore();
});
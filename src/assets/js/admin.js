// Admin Panel JavaScript
class AdminPanel {
  constructor() {
    this.currentPage = 'dashboard';
    this.products = this.loadProducts();
    this.init();
  }

  init() {
    this.initNavigation();
    this.initMenuToggle();
    this.initProductModal();
    this.initCharts();
    this.initFilterButtons();
    this.initSettingsForms();
  }

  // Navigation
  initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        this.navigateTo(page);
      });
    });

    document.querySelectorAll('.view-all').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        this.navigateTo(page);
      });
    });
  }

  navigateTo(page) {
    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
      if (item.dataset.page === page) {
        item.classList.add('active');
      }
    });

    // Update page
    document.querySelectorAll('.page').forEach(p => {
      p.classList.remove('active');
    });
    document.getElementById(page).classList.add('active');

    this.currentPage = page;

    // Close sidebar on mobile
    document.getElementById('sidebar').classList.remove('active');
  }

  // Menu Toggle
  initMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    menuToggle?.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }

  // Product Modal
  initProductModal() {
    const modal = document.getElementById('productModal');
    const addBtn = document.getElementById('addProductBtn');
    const closeBtn = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelModal');
    const form = document.getElementById('productForm');

    addBtn?.addEventListener('click', () => {
      document.getElementById('modalTitle').textContent = 'Add Product';
      form.reset();
      modal.classList.add('active');
    });

    closeBtn?.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    cancelBtn?.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveProduct();
    });

    // Edit buttons
    document.querySelectorAll('.action-btn.edit').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('modalTitle').textContent = 'Edit Product';
        modal.classList.add('active');
      });
    });

    // Delete buttons
    document.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this product?')) {
          this.showToast('Product deleted successfully');
        }
      });
    });
  }

  saveProduct() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('active');
    this.showToast('Product saved successfully');
  }

  // Charts
  initCharts() {
    this.initRevenueChart();
  }

  initRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Revenue',
          data: [4200, 3800, 5100, 4800, 6200, 7500, 6800],
          borderColor: '#d4af37',
          backgroundColor: 'rgba(212, 175, 55, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointBackgroundColor: '#d4af37',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: '#f0f0f0'
            },
            ticks: {
              callback: function(value) {
                return '$' + value.toLocaleString();
              }
            }
          }
        }
      }
    });
  }

  // Filter Buttons
  initFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.parentElement.querySelectorAll('.filter-btn').forEach(b => {
          b.classList.remove('active');
        });
        btn.classList.add('active');
      });
    });
  }

  // Settings Forms
  initSettingsForms() {
    document.querySelectorAll('.settings-form').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.showToast('Settings saved successfully');
      });
    });
  }

  // Products
  loadProducts() {
    return [
      { id: 1, name: 'Chronos Elite Watch', sku: 'LX-W001', price: 299, stock: 45, category: 'Accessories', status: 'active', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop' },
      { id: 2, name: 'Sonic Pro Headphones', sku: 'LX-H002', price: 349, stock: 32, category: 'Audio', status: 'active', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=60&h=60&fit=crop' },
      { id: 3, name: 'Lumina X1 Camera', sku: 'LX-C003', price: 599, stock: 18, category: 'Photography', status: 'active', image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=60&h=60&fit=crop' },
      { id: 4, name: 'Air Max Elite Sneakers', sku: 'LX-S004', price: 189, stock: 67, category: 'Footwear', status: 'active', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=60&h=60&fit=crop' }
    ];
  }

  // Toast
  showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    toastMessage.textContent = message;
    toast.classList.add('active');

    setTimeout(() => {
      toast.classList.remove('active');
    }, 3000);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  window.adminPanel = new AdminPanel();
});
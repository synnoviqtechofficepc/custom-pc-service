/**
 * PC Builder Pro - Dashboard JavaScript
 * Handles all dashboard-specific functionality
 */

// State Management
let currentBuild = {
  cpu: null,
  gpu: null,
  ram: null,
  storage: null,
  motherboard: null,
  psu: null
};

const componentsData = {
  cpu: [
    { id: 1, name: 'Intel Core i9-13900K', price: 589.99, specs: '24 Cores, 5.8GHz', brand: 'Intel' },
    { id: 2, name: 'AMD Ryzen 9 7950X', price: 549.99, specs: '16 Cores, 5.7GHz', brand: 'AMD' },
    { id: 3, name: 'Intel Core i7-13700K', price: 409.99, specs: '16 Cores, 5.4GHz', brand: 'Intel' },
    { id: 4, name: 'AMD Ryzen 7 7800X3D', price: 449.99, specs: '8 Cores, 5.0GHz', brand: 'AMD' },
  ],
  gpu: [
    { id: 5, name: 'NVIDIA RTX 4090', price: 1599.99, specs: '24GB GDDR6X', brand: 'NVIDIA' },
    { id: 6, name: 'NVIDIA RTX 4080', price: 1199.99, specs: '16GB GDDR6X', brand: 'NVIDIA' },
    { id: 7, name: 'AMD RX 7900 XTX', price: 999.99, specs: '24GB GDDR6', brand: 'AMD' },
  ],
  ram: [
    { id: 8, name: 'Corsair Vengeance 32GB DDR5', price: 129.99, specs: '6000MHz CL36', brand: 'Corsair' },
    { id: 9, name: 'G.Skill Trident Z5 64GB DDR5', price: 249.99, specs: '6400MHz CL32', brand: 'G.Skill' },
  ],
  storage: [
    { id: 10, name: 'Samsung 990 Pro 2TB NVMe SSD', price: 159.99, specs: 'Read: 7450MB/s', brand: 'Samsung' },
    { id: 11, name: 'WD Black SN850X 2TB NVMe SSD', price: 149.99, specs: 'Read: 7300MB/s', brand: 'Western Digital' },
  ],
  motherboard: [
    { id: 12, name: 'ASUS ROG Strix Z790-E', price: 449.99, specs: 'Intel LGA1700, DDR5', brand: 'ASUS' },
    { id: 13, name: 'Gigabyte X670E AORUS Master', price: 499.99, specs: 'AMD AM5, DDR5', brand: 'Gigabyte' },
  ],
  psu: [
    { id: 14, name: 'Corsair RM850x 850W', price: 149.99, specs: '80+ Gold, Fully Modular', brand: 'Corsair' },
    { id: 15, name: 'Seasonic Prime TX-1000', price: 249.99, specs: '80+ Titanium, 1000W', brand: 'Seasonic' },
  ]
};

// Global Initialization
document.addEventListener('DOMContentLoaded', function () {
  console.log('Dashboard Initializing...');
  if (!checkLogin()) return;
  
  updateUserDisplay();
  initDashboardEvents();
  
  // Default view
  switchSection('dashboard');
  
  // Update UI stats if user exists
  const user = getUserData();
  if (user) {
    document.getElementById('userNameDisplay').textContent = user.name;
    document.getElementById('welcomeUserName').textContent = user.name;
  }
  
  highlightCurrentPage();
});

// Helper Functions
function highlightCurrentPage() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach((link) => {
    const linkPath = link.getAttribute('href');
    if (currentPath.endsWith(linkPath) || (currentPath.endsWith('/') && linkPath === 'index.html')) {
      link.classList.add('active');
    }
  });
}
function checkLogin() {
  const isLoggedIn = localStorage.getItem('pcBuilderLoggedIn');
  if (!isLoggedIn || isLoggedIn !== 'true') {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

function getUserData() {
  const user = localStorage.getItem('pcBuilderUser');
  try {
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
}

function updateUserDisplay() {
  const user = getUserData();
  if (!user) return;

  const targetIds = {
    'userNameDisplay': user.name,
    'welcomeUserName': user.name,
    'profileName': user.name,
    'userEmailDisplay': user.email,
    'profileEmail': user.email,
    'profilePhone': user.phone || ''
  };

  for (const [id, value] of Object.entries(targetIds)) {
    const el = document.getElementById(id);
    if (el) {
      if (el.tagName === 'INPUT') el.value = value;
      else el.textContent = value;
    }
  }
}

function initDashboardEvents() {
  // Sidebar Navigation
  document.querySelectorAll('.menu-link').forEach(link => {
    const section = link.getAttribute('data-section');
    if (section) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchSection(section);
      });
    }
  });

  // Hamburger Toggle
  const hamburger = document.getElementById('hamburger-menu');
  const sidebar = document.querySelector('.dashboard-sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  
  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('active');
      if (overlay) overlay.classList.toggle('active');
    });
  }

  // Close sidebar when clicking overlay
  if (overlay && sidebar) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('active');
      overlay.classList.remove('active');
    });
  }

  // PC Builder Categories
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', function() {
      const cat = this.getAttribute('data-category');
      loadComponents(cat);
    });
  });

  // Settings Tabs
  setupSettingsTabs();

  // Notification Bell
  const bell = document.getElementById('notificationBell');
  if (bell) bell.addEventListener('click', showNotificationsPopup);
}

// Section Switching
window.switchSection = function(sectionId) {
  console.log('Switching to session:', sectionId);
  const sections = document.querySelectorAll('.dashboard-section');
  const links = document.querySelectorAll('.menu-link');
  const title = document.getElementById('dashboardTitle');

  sections.forEach(s => s.classList.remove('active'));
  links.forEach(l => l.classList.remove('active'));

  const targetSection = document.getElementById(sectionId);
  if (targetSection) {
    targetSection.classList.add('active');
    
    // Update active link
    const activeLink = document.querySelector(`.menu-link[data-section="${sectionId}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Update Title
    const titles = {
      dashboard: 'Dashboard Overview',
      'pc-builder': 'PC Configuration Builder',
      orders: 'Order Tracking',
      settings: 'Account Settings'
    };
    if (title) title.textContent = titles[sectionId] || 'Dashboard';

    // Section specific init
    if (sectionId === 'pc-builder') loadComponents('cpu');
  }

  // Close sidebar on small screens
  const sidebar = document.querySelector('.dashboard-sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (window.innerWidth <= 768 && sidebar) {
    sidebar.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
  }
};

// PC Builder Logic
window.loadComponents = function(category) {
  const list = document.getElementById('componentsList');
  if (!list) return;

  const data = componentsData[category] || [];
  list.innerHTML = '';

  if (data.length === 0) {
    list.innerHTML = '<div class="component-placeholder"><p class="text-secondary">No components available</p></div>';
    return;
  }

  data.forEach(comp => {
    const card = document.createElement('div');
    card.className = 'card component-card';
    card.innerHTML = `
      <div class="d-flex justify-between align-center mb-2">
        <span class="badge badge-primary">${comp.brand}</span>
        <span class="price">$${comp.price}</span>
      </div>
      <h4>${comp.name}</h4>
      <p class="text-secondary">${comp.specs}</p>
      <button class="btn btn-primary w-100 mt-2" onclick="selectComponent('${category}', ${comp.id})">
        <i class="fas fa-plus"></i> Add to Build
      </button>
    `;
    list.appendChild(card);
  });

  // Update active category UI
  document.querySelectorAll('.category-card').forEach(c => {
    c.classList.toggle('active', c.getAttribute('data-category') === category);
  });
};

window.selectComponent = function(category, id) {
  const comp = componentsData[category]?.find(c => c.id === id);
  if (comp) {
    currentBuild[category] = comp;
    updateBuildSummary();
    showNotification(`${comp.name} added to build`, 'success');
  }
};

window.removeComponent = function(category) {
  currentBuild[category] = null;
  updateBuildSummary();
  showNotification('Component removed', 'info');
};

function updateBuildSummary() {
  const summary = document.getElementById('buildSummary');
  const totalEl = document.getElementById('buildTotal');
  if (!summary || !totalEl) return;

  let html = '';
  let total = 0;

  for (const [cat, comp] of Object.entries(currentBuild)) {
    if (comp) {
      total += comp.price;
      html += `
        <div class="component-item">
          <div>
            <strong>${cat.toUpperCase()}</strong>
            <div>${comp.name}</div>
          </div>
          <div>
            <span class="price">$${comp.price}</span>
            <button class="btn btn-sm btn-outline" onclick="removeComponent('${cat}')">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      `;
    }
  }

  summary.innerHTML = html || '<p class="text-secondary">No components selected yet</p>';
  totalEl.textContent = `$${total.toFixed(2)}`;
  
  // Compatibility Check
  const checkEl = document.getElementById('compatibilityCheck');
  if (checkEl) {
    let warn = [];
    if (currentBuild.cpu && currentBuild.motherboard) {
      if (currentBuild.cpu.name.includes('Intel') !== currentBuild.motherboard.name.includes('Intel')) {
        warn.push('CPU and motherboard socket mismatch');
      }
    }
    if (warn.length > 0) {
      checkEl.innerHTML = `<div class="compatibility-warning"><h4><i class="fas fa-exclamation-triangle"></i> Warnings</h4><ul>${warn.map(w => `<li>${w}</li>`).join('')}</ul></div>`;
    } else if (Object.values(currentBuild).some(c => c !== null)) {
      checkEl.innerHTML = '<div class="compatibility-success"><h4><i class="fas fa-check-circle"></i> Compatible</h4></div>';
    } else {
      checkEl.innerHTML = '';
    }
  }
}

// Settings Logic
function setupSettingsTabs() {
  const tabs = document.querySelectorAll('.settings-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', function() {
      tabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      renderSettingsContent(this.getAttribute('data-tab'));
    });
  });
}

function renderSettingsContent(tab) {
  const container = document.getElementById('settingsContent');
  if (!container) return;

  const user = getUserData() || { name: '', email: '', phone: '' };
  let html = '';

  switch(tab) {
    case 'profile':
      html = `<h3>Personal Information</h3>
              <div class="form-group mb-3"><label class="form-label">Full Name</label><input type="text" class="form-control" id="profileName" value="${user.name}"></div>
              <div class="form-group mb-3"><label class="form-label">Email Address</label><input type="email" class="form-control" id="profileEmail" value="${user.email}"></div>
              <div class="form-group mb-4"><label class="form-label">Phone Number</label><input type="tel" class="form-control" id="profilePhone" value="${user.phone || ''}"></div>
              <button class="btn btn-primary" onclick="saveProfile()">Save Profile Changes</button>`;
      break;
    case 'security':
      html = `<h3>Security Settings</h3>
              <div class="form-group mb-3"><label class="form-label">New Password</label><input type="password" class="form-control" placeholder="Minimum 8 characters"></div>
              <div class="form-group mb-4"><label class="form-label">Confirm Password</label><input type="password" class="form-control" placeholder="••••••••"></div>
              <button class="btn btn-primary">Update Password</button>`;
      break;
    case 'notifications':
      html = `<h3>Notification Preferences</h3>
              <div class="card p-4 mb-4">
                <div class="d-flex align-center justify-between mb-3"><span>Order Updates</span><input type="checkbox" checked></div>
                <div class="d-flex align-center justify-between"><span>Newsletter</span><input type="checkbox"></div>
              </div>
              <button class="btn btn-primary">Save Preferences</button>`;
      break;
    case 'billing':
      html = `<h3>Billing & Payments</h3>
              <div class="card p-4">
                <p>Saved Card: Visa ending in 4242</p>
                <button class="btn btn-outline btn-sm">Manage Methods</button>
              </div>`;
      break;
  }
  container.innerHTML = `<div class="settings-form">${html}</div>`;
}

window.saveProfile = function() {
  const name = document.getElementById('profileName')?.value;
  const email = document.getElementById('profileEmail')?.value;
  const phone = document.getElementById('profilePhone')?.value;

  const user = getUserData();
  if (user) {
    user.name = name;
    user.email = email;
    user.phone = phone;
    localStorage.setItem('pcBuilderUser', JSON.stringify(user));
    localStorage.setItem('pcBuilderUserName', name);
    localStorage.setItem('pcBuilderUserEmail', email);
    updateUserDisplay();
    showNotification('Profile updated!', 'success');
  }
};

// Utilities
window.handleLogout = function(e) {
  if (e) e.preventDefault();
  if (confirm('Logout?')) {
    localStorage.removeItem('pcBuilderLoggedIn');
    localStorage.removeItem('pcBuilderUser');
    window.location.href = 'login.html';
  }
};

function showNotificationsPopup() {
  const existing = document.querySelector('.notifications-popup');
  if (existing) { existing.remove(); return; }

  const popup = document.createElement('div');
  popup.className = 'notifications-popup card p-3';
  popup.style.cssText = 'position: absolute; top: 60px; right: 20px; width: 300px; z-index: 1000; box-shadow: var(--shadow-lg); background: white;';
  popup.innerHTML = `<h4>Notifications</h4><div class="p-2 border-bottom small">Order #PC-2024-001 shipped</div><div class="p-2 border-bottom small">Welcome to Dashboard!</div>`;
  document.body.appendChild(popup);
  
  document.addEventListener('click', function close(e) {
    if (!popup.contains(e.target) && !document.getElementById('notificationBell').contains(e.target)) {
      popup.remove();
      document.removeEventListener('click', close);
    }
  });
}

function showNotification(message, type = 'info') {
  const n = document.createElement('div');
  n.className = 'notification';
  const colors = { success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6' };
  n.style.cssText = `position: fixed; bottom: 20px; right: 20px; background: ${colors[type]}; color: white; padding: 1rem; border-radius: 8px; z-index: 2000; animation: slideIn 0.3s ease;`;
  n.innerHTML = `<div class="d-flex justify-between align-center"><span>${message}</span><i class="fas fa-times ml-2 cursor-pointer" onclick="this.parentElement.parentElement.remove()"></i></div>`;
  document.body.appendChild(n);
  setTimeout(() => { if (n.parentNode) n.remove(); }, 4000);
}

// Global actions
window.saveBuild = () => showNotification('Build saved!', 'success');
window.addToCart = () => showNotification('Added to cart!', 'success');

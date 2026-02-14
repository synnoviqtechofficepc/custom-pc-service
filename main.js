/**
 * PC Builder Pro - Main JavaScript File
 * Contains global functionality for all pages
 */

// Global Variables
let cart = JSON.parse(localStorage.getItem('cart')) || []
let user = JSON.parse(localStorage.getItem('user')) || null

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
  initializeCart()
  // initializeTheme() // Handled by theme.js
  initializeNotifications()
  setupEventListeners()

  // Check for user session
  checkUserSession()

  // Initialize live chat if element exists
  if (document.getElementById('chatToggle')) {
    initializeChat()
  }
})

// ===== CART MANAGEMENT =====
function initializeCart() {
  updateCartCount()
  updateCartTotal()
}

function updateCartCount() {
  const cartCountElements = document.querySelectorAll('.cart-count')
  cartCountElements.forEach((element) => {
    element.textContent = cart.length
  })
}

function updateCartTotal() {
  const cartTotalElements = document.querySelectorAll('.cart-total')
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  cartTotalElements.forEach((element) => {
    element.textContent = `$${total.toFixed(2)}`
  })
}

function addToCart(product, quantity = 1) {
  // Check if product already exists in cart
  const existingItem = cart.find((item) => item.id === product.id)

  if (existingItem) {
    existingItem.quantity += quantity
  } else {
    cart.push({
      ...product,
      quantity: quantity,
    })
  }

  // Save to localStorage
  localStorage.setItem('cart', JSON.stringify(cart))

  // Update UI
  updateCartCount()
  updateCartTotal()

  // Show notification
  showNotification(`${product.name} added to cart!`, 'success')

  return cart
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId)
  localStorage.setItem('cart', JSON.stringify(cart))
  updateCartCount()
  updateCartTotal()
  showNotification('Item removed from cart', 'info')
}

function clearCart() {
  cart = []
  localStorage.setItem('cart', JSON.stringify(cart))
  updateCartCount()
  updateCartTotal()
  showNotification('Cart cleared', 'info')
}

// ===== THEME MANAGEMENT (Handled by theme.js) =====
/*
function initializeTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light'
  setTheme(savedTheme)

  // Setup theme toggle if button exists
  const themeToggle = document.getElementById('themeToggle')
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme)
    themeToggle.innerHTML =
      savedTheme === 'dark'
        ? '<i class="fas fa-sun"></i> Light Mode'
        : '<i class="fas fa-moon"></i> Dark Mode'
  }
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('theme', theme)
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme')
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark'

  setTheme(newTheme)

  // Update button icon
  const themeToggle = document.getElementById('themeToggle')
  if (themeToggle) {
    themeToggle.innerHTML =
      newTheme === 'dark'
        ? '<i class="fas fa-sun"></i> Light Mode'
        : '<i class="fas fa-moon"></i> Dark Mode'
  }
}
*/

// ===== NOTIFICATION SYSTEM =====
function initializeNotifications() {
  // Create notification container if it doesn't exist
  if (!document.getElementById('notificationContainer')) {
    const container = document.createElement('div')
    container.id = 'notificationContainer'
    container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 350px;
        `
    document.body.appendChild(container)
  }
}

function showNotification(message, type = 'info', duration = 3000) {
  const container = document.getElementById('notificationContainer')

  // Create notification element
  const notification = document.createElement('div')
  notification.className = `notification notification-${type}`
  notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">
                ${getNotificationIcon(type)}
            </div>
            <div class="notification-message">${message}</div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                &times;
            </button>
        </div>
    `

  // Add styles
  notification.style.cssText = `
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        margin-bottom: 0.5rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideInRight 0.3s ease;
    `

  container.appendChild(notification)

  // Auto-remove after duration
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = 'slideOutRight 0.3s ease'
      setTimeout(() => notification.remove(), 300)
    }
  }, duration)

  return notification
}

function getNotificationIcon(type) {
  const icons = {
    success: '<i class="fas fa-check-circle"></i>',
    error: '<i class="fas fa-exclamation-circle"></i>',
    warning: '<i class="fas fa-exclamation-triangle"></i>',
    info: '<i class="fas fa-info-circle"></i>',
  }
  return icons[type] || icons.info
}

function getNotificationColor(type) {
  const colors = {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
  }
  return colors[type] || colors.info
}

// ===== USER SESSION MANAGEMENT =====
function checkUserSession() {
  const user = JSON.parse(localStorage.getItem('user'))

  if (user) {
    updateUserUI(user)
  }
}

function updateUserUI(user) {
  // Update user avatar, name, etc.
  const userAvatarElements = document.querySelectorAll('.user-avatar')
  const userNameElements = document.querySelectorAll('.user-name')

  userAvatarElements.forEach((element) => {
    if (user.avatar) {
      element.innerHTML = `<img src="${user.avatar}" alt="${user.name}">`
    } else {
      element.innerHTML = `<i class="fas fa-user"></i>`
    }
  })

  userNameElements.forEach((element) => {
    element.textContent = user.name
  })
}

function logout() {
  localStorage.removeItem('user')
  localStorage.removeItem('cart')
  window.location.href = 'index.html'
}

// ===== LIVE CHAT =====
function initializeChat() {
  const chatToggle = document.getElementById('chatToggle')
  const chatWindow = document.getElementById('chatWindow')
  const chatClose = document.getElementById('chatClose')
  const chatSend = document.getElementById('chatSend')
  const chatInput = document.getElementById('chatInput')

  if (!chatToggle || !chatWindow) return

  // Toggle chat window
  chatToggle.addEventListener('click', () => {
    chatWindow.classList.toggle('active')
  })

  // Close chat
  chatClose.addEventListener('click', () => {
    chatWindow.classList.remove('active')
  })

  // Send message
  function sendMessage() {
    const message = chatInput.value.trim()
    if (!message) return

    addChatMessage('user', message)
    chatInput.value = ''

    // Simulate AI response after delay
    setTimeout(simulateAIResponse, 1000)
  }

  chatSend.addEventListener('click', sendMessage)
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage()
  })
}

function addChatMessage(sender, message) {
  const chatMessages = document.getElementById('chatMessages')
  if (!chatMessages) return

  const messageDiv = document.createElement('div')
  messageDiv.className = `chat-message ${sender}`
  messageDiv.innerHTML = `
        <div class="message-content">${message}</div>
        <div class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
    `

  chatMessages.appendChild(messageDiv)
  chatMessages.scrollTop = chatMessages.scrollHeight
}

function simulateAIResponse() {
  const responses = [
    "I can help you choose components for your PC build. What's your budget?",
    "That's a great choice! Would you like me to suggest compatible components?",
    'I recommend checking our compatibility checker before purchasing.',
    'Our experts can help you optimize your build for gaming or productivity.',
    'Would you like me to check the availability of that component?',
  ]

  const randomResponse = responses[Math.floor(Math.random() * responses.length)]
  addChatMessage('ai', randomResponse)
}

// ===== SEARCH FUNCTIONALITY =====
function setupEventListeners() {
  // Search functionality
  const searchInputs = document.querySelectorAll('.search-box input')
  searchInputs.forEach((input) => {
    input.addEventListener('input', debounce(handleSearch, 300))
  })

  // Mega menu hover
  const megaMenuTriggers = document.querySelectorAll('.mega-menu-container')
  megaMenuTriggers.forEach((trigger) => {
    trigger.addEventListener('mouseenter', showMegaMenu)
    trigger.addEventListener('mouseleave', hideMegaMenu)
  })
}

function handleSearch(event) {
  const query = event.target.value.trim()
  if (query.length < 2) return

  // In a real app, this would make an API call
  console.log('Searching for:', query)

  // Show search results dropdown
  showSearchResults(query)
}

function showSearchResults(query) {
  // This would be populated with actual search results
  const results = [
    { name: 'RTX 4090', category: 'GPU', price: '$1599' },
    { name: 'Intel i9-13900K', category: 'CPU', price: '$589' },
    { name: '32GB DDR5 RAM', category: 'Memory', price: '$129' },
  ]

  // Create or update results dropdown
  let dropdown = document.getElementById('searchResults')
  if (!dropdown) {
    dropdown = document.createElement('div')
    dropdown.id = 'searchResults'
    dropdown.style.cssText = `
            position: absolute;
            background: white;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            border-radius: 0.5rem;
            width: 100%;
            max-height: 400px;
            overflow-y: auto;
            z-index: 1000;
        `

    const searchBox = document.querySelector('.search-box')
    searchBox.appendChild(dropdown)
  }

  dropdown.innerHTML = results
    .map(
      (result) => `
        <div class="search-result-item">
            <div>
                <strong>${result.name}</strong>
                <div class="text-secondary">${result.category}</div>
            </div>
            <div class="price">${result.price}</div>
        </div>
    `,
    )
    .join('')
}

function showMegaMenu(event) {
  const megaMenu = event.currentTarget.querySelector('.mega-menu')
  if (megaMenu) {
    megaMenu.classList.add('active')
  }
}

function hideMegaMenu(event) {
  const megaMenu = event.currentTarget.querySelector('.mega-menu')
  if (megaMenu) {
    megaMenu.classList.remove('active')
  }
}

// ===== UTILITY FUNCTIONS =====
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price)
}

function getUrlParams() {
  const params = new URLSearchParams(window.location.search)
  const result = {}
  for (const [key, value] of params) {
    result[key] = value
  }
  return result
}

// ===== COMPATIBILITY CHECKER =====
function checkCompatibility(components) {
  const warnings = []

  // Check CPU and motherboard socket compatibility
  if (components.cpu && components.motherboard) {
    const cpuSocket = getSocketType(components.cpu)
    const motherboardSocket = getSocketType(components.motherboard)

    if (cpuSocket !== motherboardSocket) {
      warnings.push(
        `CPU socket (${cpuSocket}) doesn't match motherboard socket (${motherboardSocket})`,
      )
    }
  }

  // Check power supply wattage
  if (components.gpu && components.psu) {
    const estimatedPower = estimatePowerDraw(components)
    const psuWattage = getWattage(components.psu)

    if (estimatedPower > psuWattage * 0.8) {
      warnings.push(
        `Power supply might be insufficient. Estimated: ${estimatedPower}W, PSU: ${psuWattage}W`,
      )
    }
  }

  // Check RAM compatibility
  if (components.ram && components.motherboard) {
    const ramType = getRamType(components.ram)
    const motherboardRamType = getMotherboardRamType(components.motherboard)

    if (ramType !== motherboardRamType) {
      warnings.push(
        `RAM type (${ramType}) doesn't match motherboard support (${motherboardRamType})`,
      )
    }
  }

  return warnings
}

// Helper functions for compatibility check
function getSocketType(component) {
  // Simplified implementation
  if (component.name.includes('Intel')) return 'LGA1700'
  if (component.name.includes('AMD')) return 'AM5'
  return 'Unknown'
}

function estimatePowerDraw(components) {
  let power = 0

  if (components.cpu) power += components.cpu.name.includes('i9') ? 250 : 150
  if (components.gpu) {
    if (components.gpu.name.includes('4090')) power += 450
    else if (components.gpu.name.includes('4080')) power += 320
    else power += 200
  }
  if (components.ram) power += 30
  if (components.storage) power += 10

  return power
}

function getWattage(psu) {
  const match = psu.name.match(/(\d+)W/)
  return match ? parseInt(match[1]) : 500
}

// ===== LOCAL STORAGE HELPERS =====
function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

function loadFromStorage(key) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Error loading from localStorage:', error)
    return null
  }
}

// ===== PERFORMANCE OPTIMIZATION =====
// Lazy load images
function lazyLoadImages() {
  const images = document.querySelectorAll('img[data-src]')

  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target
        img.src = img.dataset.src
        img.removeAttribute('data-src')
        observer.unobserve(img)
      }
    })
  })

  images.forEach((img) => imageObserver.observe(img))
}

// Initialize performance features
if ('IntersectionObserver' in window) {
  document.addEventListener('DOMContentLoaded', lazyLoadImages)
}

// Export functions for use in other modules
window.PCBuilder = {
  addToCart,
  removeFromCart,
  clearCart,
  showNotification,
  checkCompatibility,
  formatPrice,
  saveToStorage,
  loadFromStorage,
}

/**
 * CART.JS - Shopping Cart Functionality
 * Handles cart operations, checkout, and order processing
 */

class ShoppingCart {
  constructor() {
    this.cart = this.loadCart() || []
    this.shippingOptions = [
      { id: 1, name: 'Express Shipping', price: 49.99, days: '2-3' },
      { id: 2, name: 'Standard Shipping', price: 24.99, days: '5-7' },
      { id: 3, name: 'Free Shipping', price: 0, days: '7-10' },
    ]
    this.assemblyOptions = [
      {
        id: 1,
        name: 'Premium Assembly',
        price: 99.99,
        description: 'Professional build with cable management',
      },
      {
        id: 2,
        name: 'Standard Assembly',
        price: 49.99,
        description: 'Basic assembly service',
      },
      {
        id: 3,
        name: 'Self Assembly',
        price: 0,
        description: 'Ship components only',
      },
    ]
    this.selectedShipping = 1
    this.selectedAssembly = 1
    this.discountCode = null
    this.discountValue = 0

    this.initializeCart()
  }

  // Initialize cart on page load
  initializeCart() {
    this.updateCartCount()
    this.updateCartDisplay()
    this.setupEventListeners()
  }

  // Load cart from localStorage
  loadCart() {
    try {
      const cartData = localStorage.getItem('pcbuilder_cart')
      return cartData ? JSON.parse(cartData) : null
    } catch (error) {
      console.error('Error loading cart:', error)
      return null
    }
  }

  // Save cart to localStorage
  saveCart() {
    try {
      localStorage.setItem('pcbuilder_cart', JSON.stringify(this.cart))
    } catch (error) {
      console.error('Error saving cart:', error)
    }
  }

  // Add item to cart
  addItem(product, quantity = 1) {
    const existingItem = this.cart.find((item) => item.id === product.id)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      this.cart.push({
        ...product,
        quantity: quantity,
        addedAt: new Date().toISOString(),
      })
    }

    this.saveCart()
    this.updateCartCount()
    this.updateCartDisplay()

    // Show notification
    this.showNotification(`${product.name} added to cart`, 'success')

    return this.cart
  }

  // Update item quantity
  updateQuantity(productId, change) {
    const item = this.cart.find((item) => item.id === productId)

    if (item) {
      item.quantity += change

      if (item.quantity < 1) {
        this.removeItem(productId)
      } else {
        this.saveCart()
        this.updateCartDisplay()
      }
    }
  }

  // Remove item from cart
  removeItem(productId) {
    this.cart = this.cart.filter((item) => item.id !== productId)
    this.saveCart()
    this.updateCartCount()
    this.updateCartDisplay()

    this.showNotification('Item removed from cart', 'info')
  }

  // Clear entire cart
  clearCart() {
    if (this.cart.length === 0) return

    if (confirm('Are you sure you want to clear your cart?')) {
      this.cart = []
      this.saveCart()
      this.updateCartCount()
      this.updateCartDisplay()

      this.showNotification('Cart cleared', 'info')
    }
  }

  // Calculate cart total
  calculateTotal() {
    const subtotal = this.cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    )

    const shipping =
      this.shippingOptions.find((s) => s.id === this.selectedShipping)?.price ||
      0
    const assembly =
      this.assemblyOptions.find((a) => a.id === this.selectedAssembly)?.price ||
      0
    const tax = subtotal * 0.08 // 8% tax

    const total = subtotal + shipping + assembly + tax - this.discountValue

    return {
      subtotal: subtotal,
      shipping: shipping,
      assembly: assembly,
      tax: tax,
      discount: this.discountValue,
      total: total,
    }
  }

  // Update cart count in header
  updateCartCount() {
    const cartCountElements = document.querySelectorAll(
      '.cart-count, .cart-icon .badge',
    )
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0)

    cartCountElements.forEach((element) => {
      element.textContent = totalItems
      element.style.display = totalItems > 0 ? 'flex' : 'none'
    })

    // Update cart button text if exists
    const cartButton = document.querySelector('.cart-button')
    if (cartButton) {
      cartButton.innerHTML = `<i class="fas fa-shopping-cart"></i> Cart (${totalItems})`
    }
  }

  // Update cart display on cart page
  updateCartDisplay() {
    const cartItemsList = document.getElementById('cartItemsList')
    const emptyCart = document.getElementById('emptyCart')
    const cartWithItems = document.getElementById('cartWithItems')

    if (!cartItemsList) return

    if (this.cart.length === 0) {
      if (emptyCart) emptyCart.style.display = 'block'
      if (cartWithItems) cartWithItems.style.display = 'none'
      return
    }

    if (emptyCart) emptyCart.style.display = 'none'
    if (cartWithItems) cartWithItems.style.display = 'block'

    // Render cart items
    cartItemsList.innerHTML = this.cart
      .map(
        (item) => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-specs">${item.specs || 'High-performance component'}</div>
                    <div class="stock-status ${item.stock || 'in-stock'}">
                        ${
                          item.stock === 'in-stock'
                            ? '<i class="fas fa-check-circle"></i> In Stock'
                            : item.stock === 'low-stock'
                              ? '<i class="fas fa-exclamation-triangle"></i> Low Stock'
                              : '<i class="fas fa-times-circle"></i> Out of Stock'
                        }
                    </div>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, -1)">-</button>
                    <input type="text" class="quantity-input" value="${item.quantity}" readonly>
                    <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, 1)">+</button>
                </div>
                <div>
                    <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                    <button class="cart-item-remove" onclick="cart.removeItem(${item.id})">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
            </div>
        `,
      )
      .join('')

    // Update summary
    this.updateCartSummary()
    this.updateCompatibilityStatus()
  }

  // Update cart summary section
  updateCartSummary() {
    const totals = this.calculateTotal()

    // Update summary items
    const summaryItems = document.querySelectorAll('.summary-item')
    if (summaryItems.length >= 4) {
      summaryItems[0].querySelector('span:last-child').textContent =
        `$${totals.subtotal.toFixed(2)}`
      summaryItems[1].querySelector('span:last-child').textContent =
        `$${totals.shipping.toFixed(2)}`
      summaryItems[2].querySelector('span:last-child').textContent =
        `$${totals.assembly.toFixed(2)}`
      summaryItems[3].querySelector('span:last-child').textContent =
        `$${totals.tax.toFixed(2)}`
    }

    // Update discount if applied
    if (this.discountValue > 0) {
      const discountElement =
        document.querySelector('.discount-item') ||
        this.createSummaryItem(
          'discount-item',
          'Discount',
          `-$${this.discountValue.toFixed(2)}`,
        )
    }

    // Update total
    const totalElement = document.querySelector(
      '.summary-total span:last-child',
    )
    if (totalElement) {
      totalElement.textContent = `$${totals.total.toFixed(2)}`
    }

    // Update cart header
    const cartHeader = document.querySelector('.cart-items h2')
    if (cartHeader) {
      const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0)
      cartHeader.textContent = `Your Cart (${totalItems} item${totalItems !== 1 ? 's' : ''})`
    }
  }

  // Create summary item if it doesn't exist
  createSummaryItem(className, label, value) {
    const summaryContainer = document.querySelector('.summary-items')
    if (!summaryContainer) return null

    const item = document.createElement('div')
    item.className = `summary-item ${className}`
    item.innerHTML = `
            <span>${label}</span>
            <span>${value}</span>
        `
    summaryContainer.appendChild(item)
    return item
  }

  // Apply discount code
  applyDiscount(code) {
    const validCodes = {
      PCBUILDER10: 0.1, // 10% off
      SAVE50: 50, // $50 off
      FREESHIP: 'freeship', // Free shipping
    }

    if (validCodes[code]) {
      if (validCodes[code] === 'freeship') {
        this.selectedShipping = 3 // Free shipping option
        this.discountValue =
          this.shippingOptions.find((s) => s.id === 1)?.price || 49.99
        this.discountCode = code
        this.showNotification('Free shipping applied!', 'success')
      } else if (typeof validCodes[code] === 'number') {
        if (validCodes[code] < 1) {
          // Percentage discount
          const subtotal = this.cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          )
          this.discountValue = subtotal * validCodes[code]
        } else {
          // Fixed amount discount
          this.discountValue = validCodes[code]
        }
        this.discountCode = code
        this.showNotification(
          `Discount code applied: $${this.discountValue.toFixed(2)} off`,
          'success',
        )
      }

      this.updateCartSummary()
      return true
    } else {
      this.showNotification('Invalid discount code', 'error')
      return false
    }
  }

  // Check component compatibility
  updateCompatibilityStatus() {
    const statusElement = document.getElementById('compatibilityStatus')
    if (!statusElement) return

    // Get unique components by category
    const componentsByCategory = {}
    this.cart.forEach((item) => {
      const category = this.getComponentCategory(item.name)
      if (category) {
        componentsByCategory[category] = item
      }
    })

    // Check compatibility
    const warnings = this.checkCompatibility(componentsByCategory)

    if (warnings.length > 0) {
      statusElement.className = 'compatibility-status compatibility-warning'
      statusElement.innerHTML = `
                <h4><i class="fas fa-exclamation-triangle"></i> Compatibility Issues Found</h4>
                <ul>
                    ${warnings.map((warning) => `<li>${warning}</li>`).join('')}
                </ul>
            `
    } else {
      statusElement.className = 'compatibility-status compatibility-ok'
      statusElement.innerHTML = `
                <h4><i class="fas fa-check-circle"></i> All Components Compatible</h4>
                <p>Your selected components work well together</p>
            `
    }

    // Update power draw estimate
    this.updatePowerDraw(componentsByCategory)
  }

  // Get component category from name
  getComponentCategory(name) {
    const lowerName = name.toLowerCase()
    if (
      lowerName.includes('cpu') ||
      lowerName.includes('intel') ||
      lowerName.includes('ryzen')
    )
      return 'cpu'
    if (
      lowerName.includes('gpu') ||
      lowerName.includes('rtx') ||
      lowerName.includes('radeon')
    )
      return 'gpu'
    if (lowerName.includes('ram') || lowerName.includes('memory')) return 'ram'
    if (
      lowerName.includes('ssd') ||
      lowerName.includes('hdd') ||
      lowerName.includes('storage')
    )
      return 'storage'
    if (lowerName.includes('motherboard')) return 'motherboard'
    if (lowerName.includes('psu') || lowerName.includes('power')) return 'psu'
    return null
  }

  // Check compatibility between components
  checkCompatibility(components) {
    const warnings = []

    // Check CPU and motherboard compatibility
    if (components.cpu && components.motherboard) {
      const cpuSocket = this.getSocketType(components.cpu.name)
      const mbSocket = this.getSocketType(components.motherboard.name)

      if (cpuSocket && mbSocket && cpuSocket !== mbSocket) {
        warnings.push(
          `CPU socket (${cpuSocket}) doesn't match motherboard socket (${mbSocket})`,
        )
      }
    }

    // Check RAM compatibility
    if (components.ram && components.motherboard) {
      const ramType = components.ram.name.includes('DDR5')
        ? 'DDR5'
        : components.ram.name.includes('DDR4')
          ? 'DDR4'
          : null

      if (ramType === 'DDR5' && components.motherboard.name.includes('DDR4')) {
        warnings.push('DDR5 RAM is not compatible with DDR4 motherboard')
      }
    }

    return warnings
  }

  // Get socket type from component name
  getSocketType(name) {
    const lowerName = name.toLowerCase()
    if (
      lowerName.includes('lga1700') ||
      lowerName.includes('13th gen') ||
      lowerName.includes('12th gen')
    )
      return 'LGA1700'
    if (lowerName.includes('am5')) return 'AM5'
    if (lowerName.includes('am4')) return 'AM4'
    return null
  }

  // Update power draw estimate
  updatePowerDraw(components) {
    const powerElement = document.querySelector('.power-draw')
    if (!powerElement) return

    let totalPower = 0

    // Estimate power draw based on components
    if (components.cpu) {
      if (
        components.cpu.name.includes('i9') ||
        components.cpu.name.includes('Ryzen 9')
      )
        totalPower += 250
      else if (
        components.cpu.name.includes('i7') ||
        components.cpu.name.includes('Ryzen 7')
      )
        totalPower += 150
      else totalPower += 100
    }

    if (components.gpu) {
      if (components.gpu.name.includes('4090')) totalPower += 450
      else if (components.gpu.name.includes('4080')) totalPower += 320
      else if (components.gpu.name.includes('4070')) totalPower += 200
      else totalPower += 150
    }

    // Add base power for other components
    totalPower += 100 // Motherboard, RAM, storage, etc.

    // Calculate recommended PSU
    const recommendedPSU = Math.ceil(totalPower / 50) * 50 + 150 // Add 150W headroom

    powerElement.innerHTML = `
            <p>Estimated Power Draw: <strong>${totalPower}W</strong></p>
            <p>Recommended PSU: <strong>${recommendedPSU}W</strong> or higher</p>
        `
  }

  // Proceed to checkout
  proceedToCheckout() {
    if (this.cart.length === 0) {
      this.showNotification('Your cart is empty', 'warning')
      return
    }

    // Save current cart state
    localStorage.setItem(
      'checkout_cart',
      JSON.stringify({
        cart: this.cart,
        shipping: this.selectedShipping,
        assembly: this.selectedAssembly,
        discount: this.discountCode,
      }),
    )

    // Redirect to checkout page
    window.location.href = 'checkout.html'
  }

  // Process checkout
  processCheckout(checkoutData) {
    // Generate order ID
    const orderId = 'PC' + Date.now() + Math.floor(Math.random() * 1000)

    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items: this.cart,
      shipping: this.shippingOptions.find(
        (s) => s.id === this.selectedShipping,
      ),
      assembly: this.assemblyOptions.find(
        (a) => a.id === this.selectedAssembly,
      ),
      discount: this.discountCode,
      totals: this.calculateTotal(),
      customer: checkoutData,
      status: 'processing',
      estimatedDelivery: this.calculateDeliveryDate(),
    }

    // Save order to localStorage
    this.saveOrder(order)

    // Clear cart
    this.cart = []
    this.saveCart()
    this.updateCartCount()

    return order
  }

  // Save order to localStorage
  saveOrder(order) {
    try {
      const orders = JSON.parse(localStorage.getItem('pcbuilder_orders')) || []
      orders.push(order)
      localStorage.setItem('pcbuilder_orders', JSON.stringify(orders))
    } catch (error) {
      console.error('Error saving order:', error)
    }
  }

  // Calculate estimated delivery date
  calculateDeliveryDate() {
    const today = new Date()
    const shippingDays =
      this.shippingOptions
        .find((s) => s.id === this.selectedShipping)
        ?.days?.split('-')[0] || 5
    const assemblyDays = this.selectedAssembly !== 3 ? 3 : 0 // 3 days for assembly

    const deliveryDate = new Date(today)
    deliveryDate.setDate(
      deliveryDate.getDate() + parseInt(shippingDays) + assemblyDays,
    )

    return deliveryDate.toISOString().split('T')[0]
  }

  // Setup event listeners
  setupEventListeners() {
    // Shipping option selection
    document.querySelectorAll('.shipping-option').forEach((option) => {
      option.addEventListener('click', (e) => {
        const id = parseInt(
          e.currentTarget.dataset.id ||
            e.currentTarget.closest('.shipping-option').dataset.id,
        )
        this.selectShipping(id)
      })
    })

    // Assembly option selection
    document.querySelectorAll('.assembly-option').forEach((option) => {
      option.addEventListener('click', (e) => {
        const id = parseInt(
          e.currentTarget.dataset.id ||
            e.currentTarget.closest('.assembly-option').dataset.id,
        )
        this.selectAssembly(id)
      })
    })

    // Discount code application
    const discountBtn = document.getElementById('applyDiscount')
    if (discountBtn) {
      discountBtn.addEventListener('click', () => {
        const codeInput = document.getElementById('discountCode')
        if (codeInput) {
          this.applyDiscount(codeInput.value.trim())
        }
      })
    }

    // Clear cart button
    const clearCartBtn = document.getElementById('clearCart')
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', () => this.clearCart())
    }

    // Proceed to checkout button
    const checkoutBtn = document.getElementById('proceedCheckout')
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => this.proceedToCheckout())
    }
  }

  // Select shipping option
  selectShipping(id) {
    this.selectedShipping = id

    // Update UI
    document.querySelectorAll('.shipping-option').forEach((option) => {
      option.classList.remove('selected')
      if (parseInt(option.dataset.id) === id) {
        option.classList.add('selected')
      }
    })

    this.updateCartSummary()
  }

  // Select assembly option
  selectAssembly(id) {
    this.selectedAssembly = id

    // Update UI
    document.querySelectorAll('.assembly-option').forEach((option) => {
      option.classList.remove('selected')
      if (parseInt(option.dataset.id) === id) {
        option.classList.add('selected')
      }
    })

    this.updateCartSummary()
  }

  // Show notification
  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div')
    notification.className = `notification notification-${type}`
    notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${
                  type === 'success'
                    ? 'check-circle'
                    : type === 'error'
                      ? 'exclamation-circle'
                      : type === 'warning'
                        ? 'exclamation-triangle'
                        : 'info-circle'
                }"></i>
                <span>${message}</span>
            </div>
        `

    // Style the notification
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${
              type === 'success'
                ? '#10b981'
                : type === 'error'
                  ? '#ef4444'
                  : type === 'warning'
                    ? '#f59e0b'
                    : '#3b82f6'
            };
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 9999;
            animation: slideIn 0.3s ease;
            display: flex;
            align-items: center;
            gap: 0.75rem;
        `

    // Add to page
    document.body.appendChild(notification)

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease'
      setTimeout(() => notification.remove(), 300)
    }, 3000)
  }

  // Export cart data
  exportCart() {
    return {
      items: this.cart,
      totals: this.calculateTotal(),
      shipping: this.selectedShipping,
      assembly: this.selectedAssembly,
      discount: this.discountCode,
    }
  }

  // Import cart data
  importCart(data) {
    this.cart = data.items || []
    this.selectedShipping = data.shipping || 1
    this.selectedAssembly = data.assembly || 1
    this.discountCode = data.discount || null

    this.saveCart()
    this.updateCartCount()
    this.updateCartDisplay()
  }
}

// Initialize global cart instance
window.cart = new ShoppingCart()

// Add CSS animations for notifications
const notificationStyles = document.createElement('style')
notificationStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`
document.head.appendChild(notificationStyles)

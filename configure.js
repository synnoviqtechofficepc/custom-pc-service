/**
 * CONFIGURATOR.JS - PC Building Configuration System
 * Handles PC building, component selection, and compatibility checking
 */

class PCConfigurator {
  constructor() {
    this.components = {
      cpu: [],
      gpu: [],
      ram: [],
      storage: [],
      motherboard: [],
      psu: [],
      cooling: [],
      case: [],
    }

    this.currentBuild = {
      cpu: null,
      gpu: null,
      ram: null,
      storage: null,
      motherboard: null,
      psu: null,
      cooling: null,
      case: null,
    }

    this.savedBuilds = this.loadSavedBuilds() || []
    this.compatibilityWarnings = []
    this.estimatedPerformance = {
      gaming: 'Not Available',
      workstation: 'Not Available',
      powerDraw: 0,
    }

    this.initializeConfigurator()
  }

  // Initialize configurator
  async initializeConfigurator() {
    await this.loadComponents()
    this.setupEventListeners()
    this.renderComponentCategories()

    // Load first category
    if (window.location.hash.includes('configurator')) {
      this.loadCategory('cpu')
    }
  }

  // Load components from data source
  async loadComponents() {
    // In a real app, this would be an API call
    // For now, we'll use sample data
    this.components = {
      cpu: [
        {
          id: 1,
          name: 'Intel Core i9-13900K',
          price: 589.99,
          specs: '24 Cores, 5.8GHz',
          socket: 'LGA1700',
          tdp: 125,
        },
        {
          id: 2,
          name: 'AMD Ryzen 9 7950X',
          price: 549.99,
          specs: '16 Cores, 5.7GHz',
          socket: 'AM5',
          tdp: 170,
        },
        {
          id: 3,
          name: 'Intel Core i7-13700K',
          price: 409.99,
          specs: '16 Cores, 5.4GHz',
          socket: 'LGA1700',
          tdp: 125,
        },
      ],
      gpu: [
        {
          id: 4,
          name: 'NVIDIA RTX 4090',
          price: 1599.99,
          specs: '24GB GDDR6X',
          power: 450,
        },
        {
          id: 5,
          name: 'NVIDIA RTX 4080',
          price: 1199.99,
          specs: '16GB GDDR6X',
          power: 320,
        },
        {
          id: 6,
          name: 'AMD RX 7900 XTX',
          price: 999.99,
          specs: '24GB GDDR6',
          power: 355,
        },
      ],
      ram: [
        {
          id: 7,
          name: 'Corsair Vengeance 32GB DDR5',
          price: 129.99,
          specs: '6000MHz CL36',
          type: 'DDR5',
        },
        {
          id: 8,
          name: 'G.Skill Trident Z5 64GB DDR5',
          price: 249.99,
          specs: '6400MHz CL32',
          type: 'DDR5',
        },
      ],
      storage: [
        {
          id: 9,
          name: 'Samsung 980 Pro 2TB',
          price: 149.99,
          specs: 'NVMe PCIe 4.0',
          type: 'SSD',
        },
        {
          id: 10,
          name: 'WD Black SN850X 4TB',
          price: 299.99,
          specs: 'NVMe PCIe 4.0',
          type: 'SSD',
        },
      ],
      motherboard: [
        {
          id: 11,
          name: 'ASUS ROG Strix Z790-E',
          price: 499.99,
          specs: 'LGA1700, DDR5',
          socket: 'LGA1700',
        },
        {
          id: 12,
          name: 'Gigabyte X670E AORUS Master',
          price: 449.99,
          specs: 'AM5, DDR5',
          socket: 'AM5',
        },
      ],
      psu: [
        {
          id: 13,
          name: 'Corsair RM1000x',
          price: 189.99,
          specs: '1000W 80+ Gold',
          wattage: 1000,
        },
        {
          id: 14,
          name: 'Seasonic PRIME TX-850',
          price: 229.99,
          specs: '850W 80+ Titanium',
          wattage: 850,
        },
      ],
      cooling: [
        {
          id: 15,
          name: 'NZXT Kraken Z73',
          price: 279.99,
          specs: '360mm AIO Liquid Cooler',
        },
        {
          id: 16,
          name: 'Noctua NH-D15',
          price: 109.99,
          specs: 'Dual Tower Air Cooler',
        },
      ],
      case: [
        {
          id: 17,
          name: 'Lian Li O11 Dynamic EVO',
          price: 159.99,
          specs: 'Mid-Tower, Tempered Glass',
        },
        {
          id: 18,
          name: 'Fractal Design North',
          price: 149.99,
          specs: 'Mid-Tower, Mesh Front',
        },
      ],
    }
  }

  // Setup event listeners
  setupEventListeners() {
    // Category selection
    document.addEventListener('click', (e) => {
      if (e.target.closest('.category-card')) {
        const categoryCard = e.target.closest('.category-card')
        const category = categoryCard.dataset.category
        this.loadCategory(category)
      }
    })

    // Component selection
    document.addEventListener('click', (e) => {
      if (e.target.closest('.component-select-btn')) {
        const button = e.target.closest('.component-select-btn')
        const componentId = parseInt(button.dataset.id)
        const category = button.dataset.category
        this.selectComponent(category, componentId)
      }
    })

    // Quick configurator on home page
    const cpuSelect = document.getElementById('cpuSelect')
    const gpuSelect = document.getElementById('gpuSelect')
    const ramSelect = document.getElementById('ramSelect')

    if (cpuSelect) {
      cpuSelect.addEventListener('change', () => this.updateQuickConfig())
    }
    if (gpuSelect) {
      gpuSelect.addEventListener('change', () => this.updateQuickConfig())
    }
    if (ramSelect) {
      ramSelect.addEventListener('change', () => this.updateQuickConfig())
    }

    // Save build
    const saveBuildBtn = document.getElementById('saveBuild')
    if (saveBuildBtn) {
      saveBuildBtn.addEventListener('click', () => this.saveCurrentBuild())
    }

    // Load build
    document.addEventListener('click', (e) => {
      if (e.target.closest('.load-build-btn')) {
        const buildId = parseInt(e.target.closest('.load-build-btn').dataset.id)
        this.loadBuild(buildId)
      }
    })

    // Share build
    const shareBuildBtn = document.getElementById('shareBuild')
    if (shareBuildBtn) {
      shareBuildBtn.addEventListener('click', () => this.shareBuild())
    }

    // Export build
    const exportBuildBtn = document.getElementById('exportBuild')
    if (exportBuildBtn) {
      exportBuildBtn.addEventListener('click', () => this.exportBuild())
    }

    // Check compatibility
    const checkCompatBtn = document.getElementById('checkCompatibility')
    if (checkCompatBtn) {
      checkCompatBtn.addEventListener('click', () => this.checkCompatibility())
    }
  }

  // Load component category
  loadCategory(category) {
    const components = this.components[category]
    if (!components) return

    // Update active category UI
    document.querySelectorAll('.category-card').forEach((card) => {
      card.classList.remove('active')
      if (card.dataset.category === category) {
        card.classList.add('active')
      }
    })

    // Render components
    const componentsGrid = document.getElementById('componentsGrid')
    if (componentsGrid) {
      componentsGrid.innerHTML = components
        .map(
          (component) => `
                <div class="component-card card">
                    <h4>${component.name}</h4>
                    <p class="component-specs">${component.specs}</p>
                    <div class="component-price">$${component.price}</div>
                    <button class="btn btn-primary component-select-btn" 
                            data-id="${component.id}" 
                            data-category="${category}">
                        Select
                    </button>
                </div>
            `,
        )
        .join('')
    }
  }

  // Select component for build
  selectComponent(category, componentId) {
    const component = this.components[category]?.find(
      (c) => c.id === componentId,
    )
    if (!component) return

    this.currentBuild[category] = component
    this.updateBuildSummary()
    this.checkCompatibility()
    this.calculatePerformance()

    // Show notification
    this.showNotification(`${component.name} added to build`, 'success')
  }

  // Update build summary display
  updateBuildSummary() {
    const buildSummary = document.getElementById('buildSummary')
    const buildTotal = document.getElementById('buildTotal')

    if (!buildSummary || !buildTotal) return

    let summaryHTML = ''
    let total = 0

    for (const [category, component] of Object.entries(this.currentBuild)) {
      if (component) {
        total += component.price
        summaryHTML += `
                    <div class="component-item" data-category="${category}">
                        <div>
                            <strong>${category.toUpperCase()}</strong>
                            <div>${component.name}</div>
                        </div>
                        <div>
                            <span class="price">$${component.price}</span>
                            <button class="btn btn-sm btn-outline remove-component" 
                                    onclick="configurator.removeComponent('${category}')">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `
      }
    }

    if (summaryHTML === '') {
      summaryHTML = '<p class="text-secondary">No components selected yet</p>'
    }

    buildSummary.innerHTML = summaryHTML
    buildTotal.textContent = `$${total.toFixed(2)}`
  }

  // Remove component from build
  removeComponent(category) {
    this.currentBuild[category] = null
    this.updateBuildSummary()
    this.checkCompatibility()
    this.showNotification('Component removed', 'info')
  }

  // Check build compatibility
  checkCompatibility() {
    this.compatibilityWarnings = []

    // Check CPU-Motherboard compatibility
    if (this.currentBuild.cpu && this.currentBuild.motherboard) {
      if (
        this.currentBuild.cpu.socket !== this.currentBuild.motherboard.socket
      ) {
        this.compatibilityWarnings.push(
          `CPU socket (${this.currentBuild.cpu.socket}) doesn't match motherboard socket (${this.currentBuild.motherboard.socket})`,
        )
      }
    }

    // Check RAM-Motherboard compatibility
    if (this.currentBuild.ram && this.currentBuild.motherboard) {
      const ramType = this.currentBuild.ram.type
      const mbSupportsDDR5 =
        this.currentBuild.motherboard.specs?.includes('DDR5')
      const mbSupportsDDR4 =
        this.currentBuild.motherboard.specs?.includes('DDR4')

      if (ramType === 'DDR5' && !mbSupportsDDR5) {
        this.compatibilityWarnings.push(
          'DDR5 RAM selected but motherboard may not support it',
        )
      }
    }

    // Check power requirements
    if (this.currentBuild.psu) {
      const requiredPower = this.calculatePowerDraw()
      const psuWattage = this.currentBuild.psu.wattage || 0

      if (requiredPower > psuWattage * 0.8) {
        // 80% load rule
        this.compatibilityWarnings.push(
          `Power supply (${psuWattage}W) may be insufficient. Estimated draw: ${requiredPower}W`,
        )
      }
    }

    // Update UI
    this.updateCompatibilityDisplay()
  }

  // Update compatibility display
  updateCompatibilityDisplay() {
    const compatElement = document.getElementById('compatibilityStatus')
    if (!compatElement) return

    if (this.compatibilityWarnings.length === 0) {
      compatElement.innerHTML = `
                <div class="compatibility-ok">
                    <h4><i class="fas fa-check-circle"></i> All Components Compatible</h4>
                    <p>Your build is ready to go!</p>
                </div>
            `
      compatElement.className = 'compatibility-status compatibility-ok'
    } else {
      compatElement.innerHTML = `
                <div class="compatibility-warning">
                    <h4><i class="fas fa-exclamation-triangle"></i> Compatibility Warnings</h4>
                    <ul>
                        ${this.compatibilityWarnings.map((warning) => `<li>${warning}</li>`).join('')}
                    </ul>
                </div>
            `
      compatElement.className = 'compatibility-status compatibility-warning'
    }
  }

  // Calculate power draw
  calculatePowerDraw() {
    let power = 0

    if (this.currentBuild.cpu) power += this.currentBuild.cpu.tdp || 100
    if (this.currentBuild.gpu) power += this.currentBuild.gpu.power || 200
    if (this.currentBuild.ram) power += 30
    if (this.currentBuild.storage) power += 10
    if (this.currentBuild.motherboard) power += 50
    if (this.currentBuild.cooling) power += 20

    // Add 20% headroom
    power = Math.ceil(power * 1.2)

    this.estimatedPerformance.powerDraw = power
    return power
  }

  // Calculate performance estimates
  calculatePerformance() {
    let gamingScore = 0
    let workstationScore = 0

    // CPU scoring
    if (this.currentBuild.cpu) {
      if (
        this.currentBuild.cpu.name.includes('i9') ||
        this.currentBuild.cpu.name.includes('7950')
      ) {
        gamingScore += 90
        workstationScore += 95
      } else if (
        this.currentBuild.cpu.name.includes('i7') ||
        this.currentBuild.cpu.name.includes('Ryzen 7')
      ) {
        gamingScore += 80
        workstationScore += 85
      } else {
        gamingScore += 60
        workstationScore += 65
      }
    }

    // GPU scoring
    if (this.currentBuild.gpu) {
      if (this.currentBuild.gpu.name.includes('4090')) {
        gamingScore += 100
        workstationScore += 90
      } else if (this.currentBuild.gpu.name.includes('4080')) {
        gamingScore += 90
        workstationScore += 85
      } else if (this.currentBuild.gpu.name.includes('7900')) {
        gamingScore += 85
        workstationScore += 80
      } else {
        gamingScore += 70
        workstationScore += 65
      }
    }

    // RAM scoring
    if (this.currentBuild.ram) {
      if (this.currentBuild.ram.name.includes('64GB')) {
        workstationScore += 30
      } else if (this.currentBuild.ram.name.includes('32GB')) {
        gamingScore += 20
        workstationScore += 20
      } else {
        gamingScore += 10
        workstationScore += 10
      }
    }

    // Calculate averages
    const componentCount = Object.values(this.currentBuild).filter(
      (c) => c !== null,
    ).length
    if (componentCount > 0) {
      gamingScore = Math.round(gamingScore / 3)
      workstationScore = Math.round(workstationScore / 3)
    }

    // Convert scores to descriptions
    this.estimatedPerformance.gaming =
      this.getPerformanceDescription(gamingScore)
    this.estimatedPerformance.workstation =
      this.getPerformanceDescription(workstationScore)

    // Update UI if exists
    this.updatePerformanceDisplay()
  }

  // Convert score to description
  getPerformanceDescription(score) {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Very Good'
    if (score >= 70) return 'Good'
    if (score >= 60) return 'Average'
    return 'Entry Level'
  }

  // Update performance display
  updatePerformanceDisplay() {
    const perfElement = document.getElementById('performanceEstimate')
    if (perfElement) {
      perfElement.innerHTML = `
                <div class="performance-metrics">
                    <div class="metric">
                        <span class="metric-label">Gaming:</span>
                        <span class="metric-value">${this.estimatedPerformance.gaming}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Workstation:</span>
                        <span class="metric-value">${this.estimatedPerformance.workstation}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Power Draw:</span>
                        <span class="metric-value">${this.estimatedPerformance.powerDraw}W</span>
                    </div>
                </div>
            `
    }
  }

  // Save current build
  saveCurrentBuild() {
    const buildName = prompt('Enter a name for your build:', 'My Custom PC')
    if (!buildName) return

    const build = {
      id: Date.now(),
      name: buildName,
      date: new Date().toISOString(),
      components: { ...this.currentBuild },
      total: this.calculateTotal(),
      compatibility: this.compatibilityWarnings,
      performance: this.estimatedPerformance,
    }

    this.savedBuilds.push(build)
    this.saveSavedBuilds()

    this.showNotification(`Build "${buildName}" saved successfully`, 'success')
  }

  // Load saved build
  loadBuild(buildId) {
    const build = this.savedBuilds.find((b) => b.id === buildId)
    if (!build) {
      this.showNotification('Build not found', 'error')
      return
    }

    this.currentBuild = { ...build.components }
    this.updateBuildSummary()
    this.checkCompatibility()
    this.calculatePerformance()

    this.showNotification(`Build "${build.name}" loaded`, 'success')
  }

  // Share build
  shareBuild() {
    const buildData = {
      name: 'My PC Build',
      components: this.currentBuild,
      total: this.calculateTotal(),
      compatibility: this.compatibilityWarnings,
    }

    const shareUrl = `${window.location.origin}?build=${encodeURIComponent(JSON.stringify(buildData))}`

    if (navigator.share) {
      navigator.share({
        title: 'Check out my PC build!',
        text: 'I built this awesome PC using PC Builder Pro',
        url: shareUrl,
      })
    } else {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() =>
          this.showNotification('Build link copied to clipboard', 'success'),
        )
        .catch(() => this.showNotification('Failed to copy link', 'error'))
    }
  }

  // Export build as JSON
  exportBuild() {
    const buildData = {
      name: 'My PC Build',
      date: new Date().toISOString(),
      components: this.currentBuild,
      total: this.calculateTotal(),
      compatibility: this.compatibilityWarnings,
      performance: this.estimatedPerformance,
    }

    const dataStr = JSON.stringify(buildData, null, 2)
    const dataUri =
      'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr)

    const exportFileDefaultName = `pc-build-${Date.now()}.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()

    this.showNotification('Build exported successfully', 'success')
  }

  // Calculate total price
  calculateTotal() {
    return Object.values(this.currentBuild)
      .filter((component) => component !== null)
      .reduce((total, component) => total + component.price, 0)
  }

  // Load saved builds from localStorage
  loadSavedBuilds() {
    try {
      const saved = localStorage.getItem('pcbuilder_saved_builds')
      return saved ? JSON.parse(saved) : null
    } catch (error) {
      console.error('Error loading saved builds:', error)
      return null
    }
  }

  // Save builds to localStorage
  saveSavedBuilds() {
    try {
      localStorage.setItem(
        'pcbuilder_saved_builds',
        JSON.stringify(this.savedBuilds),
      )
    } catch (error) {
      console.error('Error saving builds:', error)
    }
  }

  // Render component categories
  renderComponentCategories() {
    const categoriesGrid = document.querySelector('.component-categories')
    if (!categoriesGrid) return

    const categories = [
      { id: 'cpu', name: 'CPU', icon: 'microchip', description: 'Processor' },
      { id: 'gpu', name: 'GPU', icon: 'video', description: 'Graphics Card' },
      { id: 'ram', name: 'RAM', icon: 'memory', description: 'Memory' },
      { id: 'storage', name: 'Storage', icon: 'hdd', description: 'SSD/HDD' },
      {
        id: 'motherboard',
        name: 'Motherboard',
        icon: 'server',
        description: 'Mainboard',
      },
      { id: 'psu', name: 'PSU', icon: 'plug', description: 'Power Supply' },
      {
        id: 'cooling',
        name: 'Cooling',
        icon: 'fan',
        description: 'CPU Cooler',
      },
      { id: 'case', name: 'Case', icon: 'desktop', description: 'PC Case' },
    ]

    categoriesGrid.innerHTML = categories
      .map(
        (cat) => `
            <div class="category-card" data-category="${cat.id}">
                <div class="category-icon">
                    <i class="fas fa-${cat.icon}"></i>
                </div>
                <h4>${cat.name}</h4>
                <p class="text-secondary">${cat.description}</p>
            </div>
        `,
      )
      .join('')
  }

  // Quick configurator update (for home page)
  updateQuickConfig() {
    const cpuSelect = document.getElementById('cpuSelect')
    const gpuSelect = document.getElementById('gpuSelect')
    const ramSelect = document.getElementById('ramSelect')
    const estimatedTotal = document.getElementById('estimatedTotal')
    const estimatedPerformance = document.getElementById('estimatedPerformance')

    if (!cpuSelect || !gpuSelect || !ramSelect) return

    let total = 0
    let performance = 'Select components'

    // Calculate total based on selections
    if (cpuSelect.value) {
      const cpuPrice = this.getPriceFromOption(cpuSelect.value)
      total += cpuPrice
    }

    if (gpuSelect.value) {
      const gpuPrice = this.getPriceFromOption(gpuSelect.value)
      total += gpuPrice
    }

    if (ramSelect.value) {
      const ramPrice = this.getPriceFromOption(ramSelect.value)
      total += ramPrice
    }

    // Estimate performance
    if (cpuSelect.value && gpuSelect.value) {
      if (cpuSelect.value.includes('i9') && gpuSelect.value.includes('4090')) {
        performance = 'Ultimate 4K Gaming'
      } else if (
        cpuSelect.value.includes('i7') &&
        gpuSelect.value.includes('4080')
      ) {
        performance = 'High-End Gaming'
      } else {
        performance = 'Great for 1440p Gaming'
      }
    }

    if (estimatedTotal) estimatedTotal.textContent = `$${total}`
    if (estimatedPerformance) estimatedPerformance.textContent = performance
  }

  // Extract price from option value
  getPriceFromOption(optionValue) {
    const match = optionValue.match(/\$(\d+)/)
    return match ? parseInt(match[1]) : 0
  }

  // Show notification
  showNotification(message, type = 'info') {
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
        `

    document.body.appendChild(notification)

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease'
      setTimeout(() => notification.remove(), 300)
    }, 3000)
  }

  // Add build to cart
  addBuildToCart() {
    // Convert current build to cart items
    const cartItems = Object.values(this.currentBuild)
      .filter((component) => component !== null)
      .map((component) => ({
        id: component.id,
        name: component.name,
        price: component.price,
        quantity: 1,
        category: this.getComponentCategory(component),
      }))

    // Add each item to cart
    if (window.cart) {
      cartItems.forEach((item) => window.cart.addItem(item))
      this.showNotification('Build added to cart!', 'success')

      // Redirect to cart page
      setTimeout(() => {
        window.location.href = 'cart.html'
      }, 1500)
    } else {
      this.showNotification('Cart system not available', 'error')
    }
  }

  // Get component category
  getComponentCategory(component) {
    const name = component.name.toLowerCase()
    if (
      name.includes('cpu') ||
      name.includes('intel') ||
      name.includes('ryzen')
    )
      return 'cpu'
    if (name.includes('gpu') || name.includes('rtx') || name.includes('radeon'))
      return 'gpu'
    if (name.includes('ram') || name.includes('memory')) return 'ram'
    if (
      name.includes('ssd') ||
      name.includes('hdd') ||
      name.includes('storage')
    )
      return 'storage'
    if (name.includes('motherboard')) return 'motherboard'
    if (name.includes('psu') || name.includes('power')) return 'psu'
    if (name.includes('cool') || name.includes('fan') || name.includes('aio'))
      return 'cooling'
    if (name.includes('case') || name.includes('chassis')) return 'case'
    return 'other'
  }
}

// Initialize global configurator instance
window.configurator = new PCConfigurator()

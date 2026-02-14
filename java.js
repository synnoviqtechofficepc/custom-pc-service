// Theme Toggle Functionality
document.addEventListener('DOMContentLoaded', function () {
  const themeToggleBtn = document.getElementById('themeToggle')
  const themeIcon = document.querySelector('.theme-icon')

  // Check for saved theme or prefer color scheme
  const savedTheme = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  // Set initial theme
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme)
  } else if (prefersDark) {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.setAttribute('data-theme', 'light')
  }

  // Update button text based on current theme
  updateToggleButton()

  // Toggle theme on button click
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      const currentTheme = document.documentElement.getAttribute('data-theme')
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark'

      // Apply new theme
      document.documentElement.setAttribute('data-theme', newTheme)

      // Save to localStorage
      localStorage.setItem('theme', newTheme)

      // Update button text
      updateToggleButton()

      // Dispatch custom event for other components
      document.dispatchEvent(
        new CustomEvent('themeChanged', {
          detail: { theme: newTheme },
        }),
      )
    })
  }

  function updateToggleButton() {
    const currentTheme = document.documentElement.getAttribute('data-theme')
    const themeToggleBtn = document.getElementById('themeToggle')

    if (themeToggleBtn) {
      const span = themeToggleBtn.querySelector('span')
      if (span) {
        span.textContent = currentTheme === 'dark' ? 'Light Mode' : 'Dark Mode'
      }
    }
  }

  // Listen for system theme changes
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', (e) => {
      if (!localStorage.getItem('theme')) {
        const newTheme = e.matches ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', newTheme)
        updateToggleButton()
      }
    })
})

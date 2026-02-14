/**
 * Theme and RTL Manager
 * Handles toggling between Dark/Light modes and LTR/RTL layouts.
 * Persists user preferences in localStorage.
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const themeToggleBtn = document.getElementById('themeToggle');
    const rtlToggleBtn = document.getElementById('rtlToggle');
    const htmlElement = document.documentElement;
    const bodyElement = document.body;

    // Constants
    const THEME_KEY = 'pc_builder_theme';
    const RTL_KEY = 'pc_builder_rtl';
    const DARK_THEME = 'dark';
    const LIGHT_THEME = 'light';
    const DIR_LTR = 'ltr';
    const DIR_RTL = 'rtl';

    // --- State Management ---

    function getSavedTheme() {
        return localStorage.getItem(THEME_KEY);
    }

    function saveTheme(theme) {
        localStorage.setItem(THEME_KEY, theme);
    }

    function getSavedRTL() {
        return localStorage.getItem(RTL_KEY);
    }

    function saveRTL(isRTL) {
        localStorage.setItem(RTL_KEY, isRTL ? 'true' : 'false');
    }

    // --- UI Updates ---

    function applyTheme(theme) {
        if (theme === DARK_THEME) {
            htmlElement.setAttribute('data-theme', DARK_THEME);
            if (themeToggleBtn) {
                themeToggleBtn.classList.add('active'); // Active means Dark Mode
                updateThemeIcon(true);
            }
        } else {
            htmlElement.setAttribute('data-theme', LIGHT_THEME);
            if (themeToggleBtn) {
                themeToggleBtn.classList.remove('active');
                updateThemeIcon(false);
            }
        }
        saveTheme(theme); // Ensure theme is saved when applied (sync state)
    }

    function updateThemeIcon(isDark) {
        if (themeToggleBtn) {
            themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        }
    }

    function applyRTL(isRTL) {
        if (isRTL) {
            htmlElement.setAttribute('dir', DIR_RTL);
            bodyElement.classList.add('rtl-mode');
            if (rtlToggleBtn) {
                rtlToggleBtn.classList.add('active');
                rtlToggleBtn.textContent = 'LTR'; // Button text to switch back
            }
        } else {
            htmlElement.setAttribute('dir', DIR_LTR);
            bodyElement.classList.remove('rtl-mode');
            if (rtlToggleBtn) {
                rtlToggleBtn.classList.remove('active');
                rtlToggleBtn.textContent = 'RTL'; // Button text to switch to RTL
            }
        }
        saveRTL(isRTL); // Sync state
    }

    // --- Initialization ---

    function init() {
        // Load Theme
        const savedTheme = getSavedTheme();
        // Check system preference if no saved theme
        const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            applyTheme(savedTheme);
        } else if (systemPrefersDark) {
            applyTheme(DARK_THEME);
        } else {
            applyTheme(LIGHT_THEME);
        }

        // Load RTL
        const savedRTL = getSavedRTL() === 'true';
        applyRTL(savedRTL);
    }

    // --- Event Listeners ---

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
            applyTheme(newTheme);
        });
    }

    // Header Theme Toggle
    const themeToggleHeader = document.getElementById('themeToggleHeader');
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    
    const handleThemeToggle = () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
        applyTheme(newTheme);
        updateHeaderIcons(newTheme);
    };

    if (themeToggleHeader) {
        themeToggleHeader.addEventListener('click', handleThemeToggle);
    }
    if (themeToggleMobile) {
        themeToggleMobile.addEventListener('click', (e) => {
            e.preventDefault();
            handleThemeToggle();
        });
    }

    if (rtlToggleBtn) {
        rtlToggleBtn.addEventListener('click', () => {
            const isRTL = htmlElement.getAttribute('dir') === DIR_RTL;
            applyRTL(!isRTL);
        });
    }

    // Header RTL Toggle
    const rtlToggleHeader = document.getElementById('rtlToggleHeader');
    const rtlToggleMobile = document.getElementById('rtlToggleMobile');

    const handleRTLToggle = () => {
        const isRTL = htmlElement.getAttribute('dir') === DIR_RTL;
        applyRTL(!isRTL);
    };

    if (rtlToggleHeader) {
        rtlToggleHeader.addEventListener('click', handleRTLToggle);
    }
    if (rtlToggleMobile) {
        rtlToggleMobile.addEventListener('click', (e) => {
            e.preventDefault();
            handleRTLToggle();
        });
    }

    // Update header icons based on theme
    function updateHeaderIcons(theme) {
        const icons = document.querySelectorAll('#themeToggleHeader i, #themeToggleMobile i');
        icons.forEach(icon => {
            icon.className = theme === DARK_THEME ? 'fas fa-sun' : 'fas fa-moon';
        });
    }

    // Initialize on load
    init();
});

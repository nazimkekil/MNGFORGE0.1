// Load common header and footer
async function loadCommonElements() {
    try {
        // Load header
        const headerResponse = await fetch('common-header.html');
        const headerHTML = await headerResponse.text();
        
        // Insert header after body tag
        document.body.insertAdjacentHTML('afterbegin', headerHTML);
        
        // Load footer
        const footerResponse = await fetch('common-footer.html');
        const footerHTML = await footerResponse.text();
        
        // Insert footer before closing body tag
        document.body.insertAdjacentHTML('beforeend', footerHTML);
        
        // Initialize common functionality
        initializeCommonFeatures();
        
    } catch (error) {
        console.error('Error loading common elements:', error);
    }
}

// Initialize common features after loading
function initializeCommonFeatures() {
    // Initialize theme and language from localStorage
    const savedTheme = localStorage.getItem('theme') || 'light';
    const savedLang = localStorage.getItem('lang') || 'tr';
    
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Apply saved language
    document.documentElement.setAttribute('lang', savedLang);
    
    // Update theme icons
    if (typeof setThemeIcons === 'function') {
        setThemeIcons();
    }
    
    // Update language display
    if (typeof setLanguage === 'function') {
        setLanguage();
    }
    
    // Update content based on language
    if (typeof updateContent === 'function') {
        updateContent(savedLang);
    }
    
    // Initialize mobile menu
    if (typeof initMobileMenu === 'function') {
        initMobileMenu();
    }
    
    // Initialize accessibility
    if (typeof initAccessibility === 'function') {
        initAccessibility();
    }
    
    // Initialize coming soon functionality
    if (typeof initComingSoon === 'function') {
        initComingSoon();
    }
}

// Load common elements when DOM is ready
document.addEventListener('DOMContentLoaded', loadCommonElements);

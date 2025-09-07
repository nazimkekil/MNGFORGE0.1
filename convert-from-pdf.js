// PDF'den Dönüştürme JavaScript

class PDFFromConverter {
    constructor() {
        this.selectedFiles = [];
        this.selectedFormat = 'docx';
        this.isConverting = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupFormatSelection();
    }
    
    setupEventListeners() {
        const dropzone = document.getElementById('dropzone');
        const fileInput = document.getElementById('fileInput');
        
        // Dropzone events
        dropzone.addEventListener('click', () => fileInput.click());
        dropzone.addEventListener('dragover', this.handleDragOver.bind(this));
        dropzone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        dropzone.addEventListener('drop', this.handleDrop.bind(this));
        
        // File input change
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));
    }
    
    setupFormatSelection() {
        const formatOptions = document.querySelectorAll('.format-option');
        
        formatOptions.forEach(option => {
            option.addEventListener('click', () => {
                // Remove active class from all options
                formatOptions.forEach(opt => opt.classList.remove('active'));
                
                // Add active class to clicked option
                option.classList.add('active');
                
                // Update selected format
                this.selectedFormat = option.dataset.format;
                
                console.log('Selected format:', this.selectedFormat);
            });
        });
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }
    
    handleDragLeave(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
    }
    
    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }
    
    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }
    
    processFiles(files) {
        const validFiles = files.filter(file => {
            if (file.type !== 'application/pdf') {
                this.showError('Sadece PDF dosyaları kabul edilir!');
                return false;
            }
            return true;
        });
        
        if (validFiles.length === 0) return;
        
        // Add files to list
        validFiles.forEach(file => {
            if (!this.selectedFiles.find(f => f.name === file.name)) {
                this.selectedFiles.push(file);
            }
        });
        
        this.updateFileList();
        this.showSuccess(`${validFiles.length} dosya başarıyla yüklendi!`);
    }
    
    updateFileList() {
        const fileList = document.getElementById('fileList');
        
        if (this.selectedFiles.length === 0) {
            fileList.innerHTML = '';
            return;
        }
        
        fileList.innerHTML = this.selectedFiles.map((file, index) => `
            <div class="file-item">
                <div class="file-icon">
                    <i class="fa-solid fa-file-pdf"></i>
                </div>
                <div class="file-info">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${this.formatFileSize(file.size)}</div>
                </div>
                <button class="file-remove" onclick="pdfFromConverter.removeFile(${index})">
                    <i class="fa-solid fa-times"></i>
                </button>
            </div>
        `).join('');
    }
    
    removeFile(index) {
        this.selectedFiles.splice(index, 1);
        this.updateFileList();
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    async startConversion() {
        if (this.selectedFiles.length === 0) {
            this.showError('Lütfen en az bir PDF dosyası seçin!');
            return;
        }
        
        if (this.isConverting) {
            this.showWarning('Dönüştürme işlemi devam ediyor...');
            return;
        }
        
        this.isConverting = true;
        this.showProgress();
        
        try {
            // Simulate conversion process
            await this.simulateConversion();
            this.showResult();
        } catch (error) {
            this.showError('Dönüştürme sırasında bir hata oluştu!');
        } finally {
            this.isConverting = false;
        }
    }
    
    async simulateConversion() {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        const steps = [
            { progress: 10, message: 'Reading PDF...' },
            { progress: 25, message: 'Extracting content...' },
            { progress: 50, message: 'Processing text...' },
            { progress: 75, message: 'Converting format...' },
            { progress: 90, message: 'Finalizing...' },
            { progress: 100, message: 'Complete!' }
        ];
        
        for (const step of steps) {
            await new Promise(resolve => setTimeout(resolve, 800));
            
            if (progressFill) progressFill.style.width = step.progress + '%';
            if (progressText) {
                progressText.textContent = step.progress + '%';
                // Update progress message if element exists
                const progressMessage = document.getElementById('progressMessage');
                if (progressMessage) {
                    progressMessage.textContent = step.message;
                }
            }
        }
    }
    
    showProgress() {
        document.getElementById('progressSection').style.display = 'block';
        document.getElementById('resultSection').style.display = 'none';
    }
    
    showResult() {
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultSection').style.display = 'block';
        
        this.showSuccess('Dönüştürme başarıyla tamamlandı!');
    }
    
    resetConverter() {
        this.selectedFiles = [];
        this.selectedFormat = 'docx';
        this.isConverting = false;
        
        // Reset format selection
        document.querySelectorAll('.format-option').forEach(option => {
            option.classList.remove('active');
        });
        document.querySelector('.format-option[data-format="docx"]').classList.add('active');
        
        // Clear file list
        this.updateFileList();
        
        // Hide sections
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultSection').style.display = 'none';
        
        // Reset file input
        document.getElementById('fileInput').value = '';
        
        this.showInfo('Dönüştürücü sıfırlandı. Yeni dosyalar yükleyebilirsiniz.');
    }
    
    showSuccess(message) {
        if (window.notifications) {
            window.notifications.success(message);
        } else {
            alert(message);
        }
    }
    
    showError(message) {
        if (window.notifications) {
            window.notifications.error(message);
        } else {
            alert(message);
        }
    }
    
    showWarning(message) {
        if (window.notifications) {
            window.notifications.warning(message);
        } else {
            alert(message);
        }
    }
    
    showInfo(message) {
        if (window.notifications) {
            window.notifications.info(message);
        } else {
            alert(message);
        }
    }
}

// Global functions
function resetConverter() {
    if (window.pdfFromConverter) {
        window.pdfFromConverter.resetConverter();
    }
}

// Initialize converter when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the converter
    window.pdfFromConverter = new PDFFromConverter();
    
    // Connect the existing convert button
    const convertBtn = document.getElementById('convertBtn');
    if (convertBtn) {
        convertBtn.addEventListener('click', () => {
            if (window.pdfFromConverter.selectedFiles.length > 0) {
                window.pdfFromConverter.startConversion();
            }
        });
    }
    
    // Enable/disable convert button based on file selection
    const originalUpdateFileList = window.pdfFromConverter.updateFileList;
    window.pdfFromConverter.updateFileList = function() {
        originalUpdateFileList.call(this);
        const convertBtn = document.getElementById('convertBtn');
        if (convertBtn) {
            convertBtn.disabled = this.selectedFiles.length === 0;
        }
    };
});

// Update page content based on language
function updatePageContent(lang) {
    // Update all elements with data-tr and data-en attributes
    const elements = document.querySelectorAll('[data-tr], [data-en]');
    
    elements.forEach(element => {
        const text = element.getAttribute(`data-${lang}`);
        if (text) {
            element.textContent = text;
        }
    });
    
    // Update page title
    if (lang === 'en') {
        document.title = 'Convert from PDF - MNFORGE.PDF';
    } else {
        document.title = 'PDF\'den Dönüştür - MNFORGE.PDF';
    }
}

// Initialize the converter when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Hide loading spinner
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        loadingSpinner.style.display = 'none';
    }
    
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
    const langText = document.getElementById('langText');
    if (langText) {
        langText.textContent = savedLang === 'tr' ? 'Türkçe' : 'English';
    }
    
    // Update content based on language
    updatePageContent(savedLang);
    
    // Add event listener for language toggle
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.addEventListener('click', () => {
            const currentLang = document.documentElement.getAttribute('lang');
            const newLang = currentLang === 'tr' ? 'en' : 'tr';
            
            // Update language
            document.documentElement.setAttribute('lang', newLang);
            localStorage.setItem('lang', newLang);
            
            // Update language text
            if (langText) {
                langText.textContent = newLang === 'tr' ? 'Türkçe' : 'English';
            }
            
            // Update content
            updatePageContent(newLang);
            
            // Send signal to parent window (if in iframe) or trigger storage event
            if (window.parent !== window) {
                window.parent.postMessage({ type: 'languageChanged', lang: newLang }, '*');
            } else {
                // Trigger storage event for other tabs
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'lang',
                    newValue: newLang,
                    oldValue: currentLang
                }));
            }
        });
    }
    
    // Listen for language changes from other tabs or parent window
    window.addEventListener('storage', (e) => {
        if (e.key === 'lang') {
            const newLang = e.newValue;
            document.documentElement.setAttribute('lang', newLang);
            
            // Update language text
            if (langText) {
                langText.textContent = newLang === 'tr' ? 'Türkçe' : 'English';
            }
            
            // Update content
            updatePageContent(newLang);
        }
    });
    
    // Listen for messages from parent window
    window.addEventListener('message', (e) => {
        if (e.data.type === 'languageChanged') {
            const newLang = e.data.lang;
            document.documentElement.setAttribute('lang', newLang);
            
            // Update language text
            if (langText) {
                langText.textContent = newLang === 'tr' ? 'Türkçe' : 'English';
            }
            
            // Update content
            updatePageContent(newLang);
        }
    });
    
    // Initialize the converter
    window.pdfFromConverter = new PDFFromConverter();
});

// Global theme toggle function
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update theme icons
    setThemeIcons();
    
    console.log('Theme set to:', newTheme);
}

// Set theme icons based on current theme
function setThemeIcons() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const sunIcon = themeToggle.querySelector('.sun-icon');
    const moonIcon = themeToggle.querySelector('.moon-icon');
    
    if (currentTheme === 'dark') {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
    } else {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    }
}

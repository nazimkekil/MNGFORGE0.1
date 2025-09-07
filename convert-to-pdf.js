// PDF'ye Dönüştürme JavaScript

class PDFConverter {
    constructor() {
        this.files = [];
        this.maxFileSize = 100 * 1024 * 1024; // 100MB
        this.supportedTypes = {
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
            'application/msword': 'doc',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
            'application/vnd.ms-excel': 'xls',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
            'application/vnd.ms-powerpoint': 'ppt',
            'image/jpeg': 'jpg',
            'image/png': 'png'
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
    }
    
    setupEventListeners() {
        const dropzone = document.getElementById('dropzone');
        const fileInput = document.getElementById('fileInput');
        const convertBtn = document.getElementById('convertBtn');
        const clearBtn = document.getElementById('clearBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        
        // Dropzone click
        dropzone.addEventListener('click', () => {
            fileInput.click();
        });
        
        // File input change
        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
        
        // Convert button
        convertBtn.addEventListener('click', () => {
            this.convertFiles();
        });
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            this.clearFiles();
        });
        
        // Download buttons
        downloadBtn.addEventListener('click', () => {
            this.downloadSingle();
        });
        
        downloadAllBtn.addEventListener('click', () => {
            this.downloadAll();
        });
    }
    
    setupDragAndDrop() {
        const dropzone = document.getElementById('dropzone');
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, this.preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            dropzone.addEventListener(eventName, () => {
                dropzone.classList.add('dragover');
            }, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, () => {
                dropzone.classList.remove('dragover');
            }, false);
        });
        
        dropzone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        }, false);
    }
    
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    handleFiles(fileList) {
        const files = Array.from(fileList);
        const validFiles = files.filter(file => this.validateFile(file));
        
        if (validFiles.length !== files.length) {
            this.showError('Bazı dosyalar desteklenmiyor veya çok büyük');
        }
        
        this.files = [...this.files, ...validFiles];
        this.updateFileList();
        this.updateConvertButton();
    }
    
    validateFile(file) {
        // Check file size
        if (file.size > this.maxFileSize) {
            console.warn(`Dosya çok büyük: ${file.name}`);
            return false;
        }
        
        // Check file type
        if (!this.supportedTypes[file.type]) {
            console.warn(`Desteklenmeyen dosya türü: ${file.name}`);
            return false;
        }
        
        return true;
    }
    
    updateFileList() {
        const fileList = document.getElementById('fileList');
        const fileItems = document.getElementById('fileItems');
        
        if (this.files.length === 0) {
            fileList.style.display = 'none';
            return;
        }
        
        fileList.style.display = 'block';
        fileItems.innerHTML = '';
        
        this.files.forEach((file, index) => {
            const fileItem = this.createFileItem(file, index);
            fileItems.appendChild(fileItem);
        });
    }
    
    createFileItem(file, index) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-icon">
                <i class="fa-solid fa-file"></i>
            </div>
            <div class="file-info">
                <div class="file-name">${file.name}</div>
                <div class="file-size">${this.formatFileSize(file.size)}</div>
            </div>
            <div class="file-status">
                <i class="fa-solid fa-clock"></i>
                <span>Bekliyor</span>
            </div>
            <button class="file-remove" onclick="pdfConverter.removeFile(${index})">
                <i class="fa-solid fa-times"></i>
            </button>
        `;
        
        return fileItem;
    }
    
    removeFile(index) {
        this.files.splice(index, 1);
        this.updateFileList();
        this.updateConvertButton();
    }
    
    updateConvertButton() {
        const convertBtn = document.getElementById('convertBtn');
        convertBtn.disabled = this.files.length === 0;
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    async convertFiles() {
        if (this.files.length === 0) return;
        
        this.showProgress();
        this.updateFileStatus('processing');
        
        try {
            const results = [];
            
            for (let i = 0; i < this.files.length; i++) {
                const file = this.files[i];
                this.updateProgress((i / this.files.length) * 100);
                
                try {
                    const result = await this.convertFile(file);
                    results.push(result);
                    this.updateFileStatus('success', i);
                } catch (error) {
                    console.error(`Dönüştürme hatası: ${file.name}`, error);
                    this.updateFileStatus('error', i);
                }
            }
            
            this.updateProgress(100);
            this.showResults(results);
            
        } catch (error) {
            console.error('Dönüştürme hatası:', error);
            this.showError('Dönüştürme sırasında bir hata oluştu');
        }
    }
    
    async convertFile(file) {
        try {
            // Simulate conversion process with progress updates
            const steps = 10;
            for (let i = 0; i < steps; i++) {
                await new Promise(resolve => setTimeout(resolve, 200));
                // Update progress for this specific file
                this.updateFileProgress(file, (i + 1) / steps * 100);
            }
            
            // In a real implementation, you would use actual conversion libraries
            // For now, we'll create a mock PDF blob
            const mockPdfContent = this.createMockPdfContent(file);
            const blob = new Blob([mockPdfContent], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            return {
                originalName: file.name,
                pdfName: file.name.replace(/\.[^/.]+$/, '.pdf'),
                url: url,
                blob: blob,
                size: blob.size
            };
        } catch (error) {
            console.error('Conversion error:', error);
            throw new Error(`Failed to convert ${file.name}: ${error.message}`);
        }
    }
    
    createMockPdfContent(file) {
        const fileName = file.name;
        const fileSize = this.formatFileSize(file.size);
        const timestamp = new Date().toLocaleString();
        
        return `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 200
>>
stream
BT
/F1 12 Tf
100 700 Td
(Converted from: ${fileName}) Tj
0 -20 Td
(Original size: ${fileSize}) Tj
0 -20 Td
(Converted on: ${timestamp}) Tj
0 -20 Td
(Generated by MNFORGE.PDF) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000204 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
353
%%EOF`;
    }
    
    updateFileProgress(file, progress) {
        // Find the file item and update its progress
        const fileItems = document.querySelectorAll('.file-item');
        fileItems.forEach((item, index) => {
            if (this.files[index] === file) {
                const statusElement = item.querySelector('.file-status');
                if (statusElement) {
                    const text = statusElement.querySelector('span');
                    if (text) {
                        text.textContent = `Converting... ${Math.round(progress)}%`;
                    }
                }
            }
        });
    }
    
    updateFileStatus(status, index) {
        const fileItems = document.querySelectorAll('.file-item');
        if (fileItems[index]) {
            const statusElement = fileItems[index].querySelector('.file-status');
            const icon = statusElement.querySelector('i');
            const text = statusElement.querySelector('span');
            
            statusElement.className = `file-status ${status}`;
            
            switch (status) {
                case 'processing':
                    icon.className = 'fa-solid fa-spinner fa-spin';
                    text.textContent = 'İşleniyor...';
                    break;
                case 'success':
                    icon.className = 'fa-solid fa-check-circle';
                    text.textContent = 'Tamamlandı';
                    break;
                case 'error':
                    icon.className = 'fa-solid fa-exclamation-circle';
                    text.textContent = 'Hata';
                    break;
            }
        }
    }
    
    showProgress() {
        const progressSection = document.getElementById('progressSection');
        progressSection.style.display = 'block';
    }
    
    updateProgress(percentage) {
        const progressFill = document.getElementById('progressFill');
        const progressPercentage = document.getElementById('progressPercentage');
        
        progressFill.style.width = `${percentage}%`;
        progressPercentage.textContent = `${Math.round(percentage)}%`;
    }
    
    showResults(results) {
        const resultSection = document.getElementById('resultSection');
        resultSection.style.display = 'block';
        
        // Store results for download
        this.results = results;
    }
    
    showError(message) {
        if (window.notifications) {
            window.notifications.error(message);
        } else {
            alert(message);
        }
    }
    
    showSuccess(message) {
        if (window.notifications) {
            window.notifications.success(message);
        }
    }
    
    showInfo(message) {
        if (window.notifications) {
            window.notifications.info(message);
        }
    }
    
    downloadSingle() {
        if (this.results && this.results.length > 0) {
            const result = this.results[0];
            const a = document.createElement('a');
            a.href = result.url;
            a.download = result.pdfName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    }
    
    downloadAll() {
        if (this.results && this.results.length > 0) {
            // In a real implementation, you would create a ZIP file
            // For now, download the first file
            this.downloadSingle();
        }
    }
    
    clearFiles() {
        this.files = [];
        this.results = null;
        
        // Reset UI
        document.getElementById('fileList').style.display = 'none';
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultSection').style.display = 'none';
        document.getElementById('fileInput').value = '';
        
        this.updateConvertButton();
    }
}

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
        document.title = 'Convert to PDF - MNFORGE.PDF';
    } else {
        document.title = 'PDF\'ye Dönüştür - MNFORGE.PDF';
    }
}

// Initialize the converter when the page loads
document.addEventListener('DOMContentLoaded', () => {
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
    window.pdfConverter = new PDFConverter();
});

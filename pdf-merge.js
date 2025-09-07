// PDF Birleştirme JavaScript

class PDFMerger {
    constructor() {
        this.files = [];
        this.maxFileSize = 100 * 1024 * 1024; // 100MB
        this.supportedTypes = ['application/pdf'];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
    }
    
    setupEventListeners() {
        const dropzone = document.getElementById('dropzone');
        const fileInput = document.getElementById('fileInput');
        const mergeBtn = document.getElementById('mergeBtn');
        const clearBtn = document.getElementById('clearBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const sortByNameBtn = document.getElementById('sortByName');
        const sortBySizeBtn = document.getElementById('sortBySize');
        
        // Dropzone click
        dropzone.addEventListener('click', () => {
            fileInput.click();
        });
        
        // File input change
        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
        
        // Merge button
        mergeBtn.addEventListener('click', () => {
            this.mergeFiles();
        });
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            this.clearFiles();
        });
        
        // Download button
        downloadBtn.addEventListener('click', () => {
            this.downloadMerged();
        });
        
        // Sort buttons
        sortByNameBtn.addEventListener('click', () => {
            this.sortFiles('name');
        });
        
        sortBySizeBtn.addEventListener('click', () => {
            this.sortFiles('size');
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
            this.showError('Bazı dosyalar PDF değil veya çok büyük');
        }
        
        this.files = [...this.files, ...validFiles];
        this.updateFileList();
        this.updateMergeButton();
    }
    
    validateFile(file) {
        // Check file size
        if (file.size > this.maxFileSize) {
            console.warn(`Dosya çok büyük: ${file.name}`);
            return false;
        }
        
        // Check file type
        if (!this.supportedTypes.includes(file.type)) {
            console.warn(`PDF dosyası değil: ${file.name}`);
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
        fileItem.draggable = true;
        fileItem.dataset.index = index;
        
        fileItem.innerHTML = `
            <div class="file-drag-handle">
                <i class="fa-solid fa-grip-vertical"></i>
            </div>
            <div class="file-icon">
                <i class="fa-solid fa-file-pdf"></i>
            </div>
            <div class="file-info">
                <div class="file-name">${file.name}</div>
                <div class="file-size">${this.formatFileSize(file.size)}</div>
            </div>
            <div class="file-order">
                <span class="order-number">${index + 1}</span>
            </div>
            <button class="file-remove" onclick="pdfMerger.removeFile(${index})">
                <i class="fa-solid fa-times"></i>
            </button>
        `;
        
        // Add drag and drop functionality
        this.addDragListeners(fileItem, index);
        
        return fileItem;
    }
    
    addDragListeners(fileItem, index) {
        fileItem.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', index);
            fileItem.classList.add('dragging');
        });
        
        fileItem.addEventListener('dragend', () => {
            fileItem.classList.remove('dragging');
        });
        
        fileItem.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileItem.classList.add('drag-over');
        });
        
        fileItem.addEventListener('dragleave', () => {
            fileItem.classList.remove('drag-over');
        });
        
        fileItem.addEventListener('drop', (e) => {
            e.preventDefault();
            fileItem.classList.remove('drag-over');
            
            const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
            if (draggedIndex !== index) {
                this.moveFile(draggedIndex, index);
            }
        });
    }
    
    moveFile(fromIndex, toIndex) {
        const file = this.files.splice(fromIndex, 1)[0];
        this.files.splice(toIndex, 0, file);
        this.updateFileList();
    }
    
    removeFile(index) {
        this.files.splice(index, 1);
        this.updateFileList();
        this.updateMergeButton();
    }
    
    sortFiles(type) {
        if (type === 'name') {
            this.files.sort((a, b) => a.name.localeCompare(b.name));
        } else if (type === 'size') {
            this.files.sort((a, b) => b.size - a.size);
        }
        
        this.updateFileList();
    }
    
    updateMergeButton() {
        const mergeBtn = document.getElementById('mergeBtn');
        mergeBtn.disabled = this.files.length < 2;
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    async mergeFiles() {
        if (this.files.length < 2) return;
        
        this.showProgress();
        
        try {
            // Simulate merge process
            await this.simulateMerge();
            
            this.updateProgress(100);
            this.showResults();
            
        } catch (error) {
            console.error('Birleştirme hatası:', error);
            this.showError('Birleştirme sırasında bir hata oluştu');
        }
    }
    
    async simulateMerge() {
        const totalFiles = this.files.length;
        const steps = [
            { progress: 10, message: 'Preparing files...' },
            { progress: 30, message: 'Reading PDFs...' },
            { progress: 60, message: 'Merging content...' },
            { progress: 80, message: 'Optimizing...' },
            { progress: 95, message: 'Finalizing...' },
            { progress: 100, message: 'Complete!' }
        ];
        
        let currentStep = 0;
        for (let i = 0; i < totalFiles; i++) {
            const fileProgress = (i / totalFiles) * 100;
            
            // Update progress with current step
            if (currentStep < steps.length && fileProgress >= steps[currentStep].progress) {
                this.updateProgress(steps[currentStep].progress, steps[currentStep].message);
                currentStep++;
            } else {
                this.updateProgress(fileProgress);
            }
            
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Ensure we reach 100%
        this.updateProgress(100, 'Complete!');
    }
    
    updateProgress(percentage, message = '') {
        const progressFill = document.getElementById('progressFill');
        const progressPercentage = document.getElementById('progressPercentage');
        const progressMessage = document.getElementById('progressMessage');
        
        if (progressFill) progressFill.style.width = `${percentage}%`;
        if (progressPercentage) progressPercentage.textContent = `${Math.round(percentage)}%`;
        if (progressMessage && message) progressMessage.textContent = message;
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
    
    showResults() {
        const resultSection = document.getElementById('resultSection');
        resultSection.style.display = 'block';
        
        // Create mock merged PDF
        this.mergedPdfUrl = this.createMockMergedPdf();
    }
    
    createMockMergedPdf() {
        // In a real implementation, you would use a PDF library like PDF-lib
        // For now, we'll create a mock PDF
        const mockPdfContent = `%PDF-1.4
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
/Length 100
>>
stream
BT
/F1 12 Tf
100 700 Td
(Merged PDF from ${this.files.length} files) Tj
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
        
        const blob = new Blob([mockPdfContent], { type: 'application/pdf' });
        return URL.createObjectURL(blob);
    }
    
    downloadMerged() {
        if (this.mergedPdfUrl) {
            const a = document.createElement('a');
            a.href = this.mergedPdfUrl;
            a.download = 'merged-document.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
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
    
    clearFiles() {
        this.files = [];
        this.mergedPdfUrl = null;
        
        // Reset UI
        document.getElementById('fileList').style.display = 'none';
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultSection').style.display = 'none';
        document.getElementById('fileInput').value = '';
        
        this.updateMergeButton();
    }
}

// Initialize the merger when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the merger
    window.pdfMerger = new PDFMerger();
});

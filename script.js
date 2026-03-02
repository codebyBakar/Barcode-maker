// DOM Elements
        const barcodeInput = document.getElementById('barcode-input');
        const errorAlert = document.getElementById('errorAlert');
        const errorMessage = document.getElementById('errorMessage');
        const typeOptions = document.querySelectorAll('.type-option');
        const generateBtn = document.getElementById('generateBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const clearBtn = document.getElementById('clearBtn');
        const barcodeElement = document.getElementById('barcode');
        const previewContainer = document.getElementById('previewContainer');
        const previewPlaceholder = document.getElementById('previewPlaceholder');
        const previewDetails = document.getElementById('previewDetails');
        const customizationToggle = document.getElementById('customizationToggle');
        const customizationContent = document.getElementById('customizationContent');
        const widthSlider = document.getElementById('widthSlider');
        const widthValue = document.getElementById('widthValue');
        const heightSlider = document.getElementById('heightSlider');
        const heightValue = document.getElementById('heightValue');
        const colorOptions = document.querySelectorAll('.color-preview');

        // State variables
        let selectedType = 'CODE128';
        let selectedWidth = 2;
        let selectedHeight = 100;
        let selectedColor = '#000000';
        let currentBarcodeData = '';
        let debounceTimer;

        // Event Listeners
        generateBtn.addEventListener('click', generateBarcode);
        downloadBtn.addEventListener('click', downloadBarcode);
        clearBtn.addEventListener('click', clearAll);

        // Real-time input handling with debounce
        barcodeInput.addEventListener('input', function() {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                if (this.value.trim()) {
                    generateBarcode();
                } else {
                    clearPreview();
                }
            }, 300);
        });

        // Barcode type selection
        typeOptions.forEach(option => {
            option.addEventListener('click', () => {
                typeOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
                selectedType = option.getAttribute('data-type');
                if (barcodeInput.value.trim()) generateBarcode();
            });
        });

        // Customization options
        customizationToggle.addEventListener('click', () => {
            customizationToggle.classList.toggle('active');
            customizationContent.classList.toggle('active');
        });

        widthSlider.addEventListener('input', function() {
            widthValue.textContent = `${this.value}px`;
            selectedWidth = parseFloat(this.value);
            if (barcodeInput.value.trim()) generateBarcode();
        });

        heightSlider.addEventListener('input', function() {
            heightValue.textContent = `${this.value}px`;
            selectedHeight = parseInt(this.value);
            if (barcodeInput.value.trim()) generateBarcode();
        });

        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                colorOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
                selectedColor = option.getAttribute('data-color');
                if (barcodeInput.value.trim()) generateBarcode();
            });
        });

        // Auto-generate on Enter key
        barcodeInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                generateBarcode();
            }
        });

        // Generate Barcode
        function generateBarcode() {
            const data = barcodeInput.value.trim();
            
            // Validate input
            if (!data) {
                showError('Please enter some data to generate a barcode.');
                return;
            }
            
            // Additional validation for specific barcode types
            if (selectedType === 'EAN13' && !/^\d{13}$/.test(data)) {
                showError('EAN-13 requires exactly 13 digits.');
                return;
            }
            
            if (selectedType === 'UPC' && !/^\d{12}$/.test(data)) {
                showError('UPC-A requires exactly 12 digits.');
                return;
            }
            
            if (selectedType === 'CODE39' && !/^[A-Z0-9\-\s\.\$\/\+\%]+$/.test(data)) {
                showError('CODE39 only supports uppercase letters, numbers, and - . $ / + %');
                return;
            }
            
            // Hide error if shown
            hideError();
            
            try {
                // Show loading state
                generateBtn.innerHTML = '<div class="loading"></div> Generating...';
                generateBtn.disabled = true;
                
                // Clear previous barcode
                barcodeElement.style.display = 'none';
                previewPlaceholder.style.display = 'block';
                
                // Generate barcode using JsBarcode
                JsBarcode("#barcode", data, {
                    format: selectedType,
                    width: selectedWidth,
                    height: selectedHeight,
                    displayValue: true,
                    fontSize: 16,
                    background: "#ffffff",
                    lineColor: selectedColor,
                    margin: 10
                });
                
                // Show the barcode
                setTimeout(() => {
                    barcodeElement.style.display = 'block';
                    previewPlaceholder.style.display = 'none';
                    previewContainer.classList.add('has-barcode');
                    
                    // Update preview details
                    previewDetails.textContent = `Type: ${selectedType} | Data: ${data} | Size: ${selectedWidth}×${selectedHeight}`;
                    
                    // Store current barcode data for download
                    currentBarcodeData = data;
                    
                    // Enable download button
                    downloadBtn.disabled = false;
                    
                    // Reset button state
                    generateBtn.innerHTML = '<i class="fas fa-barcode"></i> Generate Barcode';
                    generateBtn.disabled = false;
                }, 100);
                
            } catch (error) {
                console.error('Error generating barcode:', error);
                showError('Error generating barcode. Please check your input and try again.');
                generateBtn.innerHTML = '<i class="fas fa-barcode"></i> Generate Barcode';
                generateBtn.disabled = false;
            }
        }

        // Download Barcode
        function downloadBarcode() {
            if (!currentBarcodeData) {
                showError('No barcode generated. Please generate a barcode first.');
                return;
            }
            
            try {
                // Show loading state
                downloadBtn.innerHTML = '<div class="loading"></div> Downloading...';
                downloadBtn.disabled = true;
                
                // Create a canvas to convert image to downloadable format
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Set canvas size
                canvas.width = barcodeElement.naturalWidth || barcodeElement.width;
                canvas.height = barcodeElement.naturalHeight || barcodeElement.height;
                
                // Draw image on canvas
                ctx.drawImage(barcodeElement, 0, 0);
                
                // Create download link
                const a = document.createElement('a');
                a.href = canvas.toDataURL('image/png');
                
                // Create filename
                const filename = `barcode_${selectedType}_${currentBarcodeData.substring(0, 20)}.png`;
                a.download = filename;
                
                // Trigger download
                document.body.appendChild(a);
                a.click();
                
                // Clean up
                setTimeout(() => {
                    document.body.removeChild(a);
                    downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
                    downloadBtn.disabled = false;
                }, 100);
                
            } catch (error) {
                console.error('Error downloading barcode:', error);
                showError('Error downloading barcode. Please try again.');
                downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
                downloadBtn.disabled = false;
            }
        }

        // Clear all inputs and outputs
        function clearAll() {
            barcodeInput.value = '';
            clearPreview();
            hideError();
            currentBarcodeData = '';
        }

        // Clear preview area
        function clearPreview() {
            barcodeElement.style.display = 'none';
            previewPlaceholder.style.display = 'block';
            previewContainer.classList.remove('has-barcode');
            previewDetails.textContent = 'Enter data and select type to generate barcode';
            downloadBtn.disabled = true;
        }

        // Utility Functions
        function showError(message) {
            errorMessage.textContent = message;
            errorAlert.style.display = 'flex';
            
            // Scroll to error message
            errorAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function hideError() {
            errorAlert.style.display = 'none';
        }
        
        // Initialize with a sample barcode
        window.addEventListener('DOMContentLoaded', function() {
            barcodeInput.value = '123456789012';
            generateBarcode();
        });
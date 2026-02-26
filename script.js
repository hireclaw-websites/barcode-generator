/**
 * BarCode Generator - Industrial Grade Barcode Generation
 * Supports CODE128, EAN13, EAN8, UPC-A, CODE39
 */

// Barcode patterns and encoding tables
const BarcodePatterns = {
    CODE128: {
        patterns: [
            '11011001100', '11001101100', '11001100110', '10010011000', '10010001100',
            '10001001100', '10011001000', '10011000100', '10001100100', '11001001000',
            '11001000100', '11000100100', '10110011100', '10011011100', '10011001110',
            '10111001100', '10011101100', '10011100110', '11001110010', '11001011100',
            '11001001110', '11011100100', '11001110100', '11101101110', '11101001100',
            '11100101100', '11100100110', '11101100100', '11100110100', '11100110010',
            '11011011000', '11011000110', '11000110110', '10100011000', '10001011000',
            '10001000110', '10110001000', '10001101000', '10001100010', '11010001000',
            '11000101000', '11000100010', '10110111000', '10110001110', '10001101110',
            '10111011000', '10111000110', '10001110110', '11101110110', '11010001110',
            '11000101110', '11011101000', '11011100010', '11011101110', '11101011000',
            '11101000110', '11100010110', '11101101000', '11101100010', '11100011010',
            '11101111010', '11001000010', '11110001010', '10100110000', '10100001100',
            '10010110000', '10010000110', '10000101100', '10000100110', '10110010000',
            '10110000100', '10011010000', '10011000010', '10000110100', '10000110010',
            '11000010010', '11001010000', '11110111010', '11000010100', '10001111010',
            '10100111100', '10010111100', '10010011110', '10111100100', '10011110100',
            '10011110010', '11110100100', '11110010100', '11110010010', '11011011110',
            '11011110110', '11110110110', '10101111000', '10100011110', '10001011110',
            '10111101000', '10111100010', '11110101000', '11110100010', '10111011110',
            '10111101110', '11101011110', '11110101110', '11010000100', '11010010000',
            '11010011100', '1100011101011'
        ],
        startA: 103, startB: 104, startC: 105, stop: 106
    },
    
    EAN13: {
        leftOdd: [
            '0001101', '0011001', '0010011', '0111101', '0100011',
            '0110001', '0101111', '0111011', '0110111', '0001011'
        ],
        leftEven: [
            '0100111', '0110011', '0011011', '0100001', '0011101',
            '0111001', '0000101', '0010001', '0001001', '0010111'
        ],
        right: [
            '1110010', '1100110', '1101100', '1000010', '1011100',
            '1001110', '1010000', '1000100', '1001000', '1110100'
        ],
        guard: '101', center: '01010'
    },
    
    EAN8: {
        left: [
            '0001101', '0011001', '0010011', '0111101', '0100011',
            '0110001', '0101111', '0111011', '0110111', '0001011'
        ],
        right: [
            '1110010', '1100110', '1101100', '1000010', '1011100',
            '1001110', '1010000', '1000100', '1001000', '1110100'
        ],
        guard: '101', center: '01010'
    },
    
    UPC: {
        left: [
            '0001101', '0011001', '0010011', '0111101', '0100011',
            '0110001', '0101111', '0111011', '0110111', '0001011'
        ],
        right: [
            '1110010', '1100110', '1101100', '1000010', '1011100',
            '1001110', '1010000', '1000100', '1001000', '1110100'
        ],
        guard: '101', center: '01010'
    },
    
    CODE39: {
        characters: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%',
        patterns: [
            '101001101101', '110100101011', '101100101011', '110110010101',
            '101001101011', '110100110101', '101100110101', '101001011011',
            '110100101101', '101100101101', '110101001011', '101101001011',
            '110110100101', '101011001011', '110101100101', '101101100101',
            '101010011011', '110101001101', '101101001101', '101011001101',
            '110101010011', '101101010011', '110110101001', '101011010011',
            '110101101001', '101101101001', '101010110011', '110101011001',
            '101101011001', '101011011001', '110010101011', '100110101011',
            '110011010101', '100101101011', '110010110101', '100110110101',
            '100101011011', '110010101101', '100110101101', '100100100101',
            '100100101001', '100101001001', '101001001001', '100101101101'
        ],
        narrow: 2,
        wide: 5
    }
};

// EAN13 first digit parity pattern
const EAN13Parity = [
    'OOOOOO', 'OOEOEE', 'OOEEOE', 'OOEEEO', 'OEOOEE',
    'OEEOOE', 'OEEEOO', 'OEOEOE', 'OEOEEO', 'OEEOEO'
];

// State
let currentBarcode = null;

// DOM Elements
const elements = {
    input: document.getElementById('barcode-input'),
    type: document.getElementById('barcode-type'),
    width: document.getElementById('barcode-width'),
    height: document.getElementById('barcode-height'),
    showText: document.getElementById('show-text'),
    widthValue: document.getElementById('width-value'),
    heightValue: document.getElementById('height-value'),
    generateBtn: document.getElementById('generate-btn'),
    display: document.getElementById('barcode-display'),
    info: document.getElementById('barcode-info'),
    infoType: document.getElementById('info-type'),
    infoLength: document.getElementById('info-length'),
    infoChecksum: document.getElementById('info-checksum'),
    downloadPng: document.getElementById('download-png'),
    downloadSvg: document.getElementById('download-svg'),
    printBtn: document.getElementById('print-btn')
};

// Event Listeners
elements.width.addEventListener('input', () => {
    elements.widthValue.textContent = elements.width.value;
});

elements.height.addEventListener('input', () => {
    elements.heightValue.textContent = elements.height.value;
});

elements.generateBtn.addEventListener('click', generateBarcode);
elements.downloadPng.addEventListener('click', downloadPNG);
elements.downloadSvg.addEventListener('click', downloadSVG);
elements.printBtn.addEventListener('click', printBarcode);

elements.input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') generateBarcode();
});

// Generate Barcode
function generateBarcode() {
    const data = elements.input.value.trim();
    const type = elements.type.value;
    
    if (!data) {
        showError('Please enter data to encode');
        return;
    }
    
    try {
        let barcode;
        switch (type) {
            case 'CODE128':
                barcode = generateCODE128(data);
                break;
            case 'EAN13':
                barcode = generateEAN13(data);
                break;
            case 'EAN8':
                barcode = generateEAN8(data);
                break;
            case 'UPC':
                barcode = generateUPC(data);
                break;
            case 'CODE39':
                barcode = generateCODE39(data);
                break;
            default:
                throw new Error('Unknown barcode type');
        }
        
        currentBarcode = barcode;
        renderBarcode(barcode);
        updateInfo(barcode);
        enableActions();
    } catch (error) {
        showError(error.message);
    }
}

// CODE128 Generator
function generateCODE128(data) {
    // Use Code B (ASCII 32-127)
    const startCode = BarcodePatterns.CODE128.startB;
    let encoded = BarcodePatterns.CODE128.patterns[startCode];
    let checksum = startCode;
    
    for (let i = 0; i < data.length; i++) {
        const charCode = data.charCodeAt(i);
        if (charCode < 32 || charCode > 127) {
            throw new Error('CODE128 only supports ASCII characters 32-127');
        }
        const value = charCode - 32;
        encoded += BarcodePatterns.CODE128.patterns[value];
        checksum += value * (i + 1);
    }
    
    checksum = checksum % 103;
    encoded += BarcodePatterns.CODE128.patterns[checksum];
    encoded += BarcodePatterns.CODE128.patterns[BarcodePatterns.CODE128.stop];
    
    return {
        type: 'CODE128',
        data: data,
        encoded: encoded,
        checksum: checksum
    };
}

// EAN13 Generator
function generateEAN13(data) {
    let digits = data.replace(/[^0-9]/g, '');
    
    if (digits.length < 12) {
        throw new Error('EAN-13 requires at least 12 digits');
    }
    if (digits.length > 13) {
        throw new Error('EAN-13 cannot exceed 13 digits');
    }
    
    // Calculate check digit if needed
    if (digits.length === 12) {
        digits += calculateEANChecksum(digits);
    }
    
    const firstDigit = parseInt(digits[0]);
    const parity = EAN13Parity[firstDigit];
    
    let encoded = BarcodePatterns.EAN13.guard;
    
    // First 6 digits (after first)
    for (let i = 1; i <= 6; i++) {
        const digit = parseInt(digits[i]);
        if (parity[i - 1] === 'O') {
            encoded += BarcodePatterns.EAN13.leftOdd[digit];
        } else {
            encoded += BarcodePatterns.EAN13.leftEven[digit];
        }
    }
    
    encoded += BarcodePatterns.EAN13.center;
    
    // Last 6 digits
    for (let i = 7; i <= 12; i++) {
        const digit = parseInt(digits[i]);
        encoded += BarcodePatterns.EAN13.right[digit];
    }
    
    encoded += BarcodePatterns.EAN13.guard;
    
    return {
        type: 'EAN-13',
        data: digits,
        encoded: encoded,
        checksum: digits[12]
    };
}

// EAN8 Generator
function generateEAN8(data) {
    let digits = data.replace(/[^0-9]/g, '');
    
    if (digits.length < 7) {
        throw new Error('EAN-8 requires at least 7 digits');
    }
    if (digits.length > 8) {
        throw new Error('EAN-8 cannot exceed 8 digits');
    }
    
    // Calculate check digit if needed
    if (digits.length === 7) {
        digits += calculateEANChecksum(digits);
    }
    
    let encoded = BarcodePatterns.EAN8.guard;
    
    // First 4 digits
    for (let i = 0; i < 4; i++) {
        const digit = parseInt(digits[i]);
        encoded += BarcodePatterns.EAN8.left[digit];
    }
    
    encoded += BarcodePatterns.EAN8.center;
    
    // Last 4 digits
    for (let i = 4; i < 8; i++) {
        const digit = parseInt(digits[i]);
        encoded += BarcodePatterns.EAN8.right[digit];
    }
    
    encoded += BarcodePatterns.EAN8.guard;
    
    return {
        type: 'EAN-8',
        data: digits,
        encoded: encoded,
        checksum: digits[7]
    };
}

// UPC-A Generator
function generateUPC(data) {
    let digits = data.replace(/[^0-9]/g, '');
    
    if (digits.length < 11) {
        throw new Error('UPC-A requires at least 11 digits');
    }
    if (digits.length > 12) {
        throw new Error('UPC-A cannot exceed 12 digits');
    }
    
    // Calculate check digit if needed
    if (digits.length === 11) {
        digits += calculateEANChecksum(digits);
    }
    
    let encoded = BarcodePatterns.UPC.guard;
    
    // First 6 digits
    for (let i = 0; i < 6; i++) {
        const digit = parseInt(digits[i]);
        encoded += BarcodePatterns.UPC.left[digit];
    }
    
    encoded += BarcodePatterns.UPC.center;
    
    // Last 6 digits
    for (let i = 6; i < 12; i++) {
        const digit = parseInt(digits[i]);
        encoded += BarcodePatterns.UPC.right[digit];
    }
    
    encoded += BarcodePatterns.UPC.guard;
    
    return {
        type: 'UPC-A',
        data: digits,
        encoded: encoded,
        checksum: digits[11]
    };
}

// CODE39 Generator
function generateCODE39(data) {
    const upperData = data.toUpperCase();
    const patterns = BarcodePatterns.CODE39;
    
    let encoded = '';
    
    for (let i = 0; i < upperData.length; i++) {
        const char = upperData[i];
        const index = patterns.characters.indexOf(char);
        if (index === -1) {
            throw new Error(`CODE39 does not support character: ${char}`);
        }
        if (encoded) encoded += '0'; // inter-character gap
        encoded += patterns.patterns[index];
    }
    
    // Add start/stop character (*)
    const startStop = patterns.patterns[patterns.characters.indexOf('*')];
    encoded = startStop + '0' + encoded + '0' + startStop;
    
    return {
        type: 'CODE39',
        data: upperData,
        encoded: encoded,
        checksum: 'N/A'
    };
}

// Calculate EAN/UPC checksum
function calculateEANChecksum(digits) {
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
        const digit = parseInt(digits[i]);
        if ((digits.length - i) % 2 === 1) {
            sum += digit * 3;
        } else {
            sum += digit;
        }
    }
    const checksum = (10 - (sum % 10)) % 10;
    return checksum.toString();
}

// Render Barcode
function renderBarcode(barcode) {
    const width = parseInt(elements.width.value);
    const height = parseInt(elements.height.value);
    const showText = elements.showText.checked;
    
    const moduleWidth = width;
    const barcodeWidth = barcode.encoded.length * moduleWidth;
    const textHeight = showText ? 20 : 0;
    const totalHeight = height + textHeight + 20;
    const totalWidth = Math.max(barcodeWidth + 40, 200);
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">`;
    svg += `<rect width="100%" height="100%" fill="white"/>`;
    
    const startX = (totalWidth - barcodeWidth) / 2;
    const startY = 10;
    
    // Draw bars
    let x = startX;
    for (let i = 0; i < barcode.encoded.length; i++) {
        if (barcode.encoded[i] === '1') {
            svg += `<rect x="${x}" y="${startY}" width="${moduleWidth}" height="${height}" fill="black"/>`;
        }
        x += moduleWidth;
    }
    
    // Draw text
    if (showText) {
        const textY = startY + height + 15;
        let displayText = barcode.data;
        
        // Format based on type
        if (barcode.type === 'EAN-13') {
            displayText = `${barcode.data[0]} ${barcode.data.slice(1, 7)} ${barcode.data.slice(7)}`;
        } else if (barcode.type === 'EAN-8') {
            displayText = `${barcode.data.slice(0, 4)} ${barcode.data.slice(4)}`;
        } else if (barcode.type === 'UPC-A') {
            displayText = `${barcode.data[0]} ${barcode.data.slice(1, 6)} ${barcode.data.slice(6, 11)} ${barcode.data[11]}`;
        }
        
        svg += `<text x="${totalWidth / 2}" y="${textY}" text-anchor="middle" font-family="monospace" font-size="14" fill="black">${displayText}</text>`;
    }
    
    svg += '</svg>';
    
    elements.display.innerHTML = `<div class="barcode-svg">${svg}</div>`;
    currentBarcode.svg = svg;
    currentBarcode.width = totalWidth;
    currentBarcode.height = totalHeight;
}

// Update Info Panel
function updateInfo(barcode) {
    elements.infoType.textContent = barcode.type;
    elements.infoLength.textContent = barcode.data.length;
    elements.infoChecksum.textContent = barcode.checksum;
    elements.info.style.display = 'flex';
}

// Enable Action Buttons
function enableActions() {
    elements.downloadPng.disabled = false;
    elements.downloadSvg.disabled = false;
    elements.printBtn.disabled = false;
}

// Show Error
function showError(message) {
    elements.display.innerHTML = `<div class="placeholder"><p class="error-message">ERROR: ${message}</p></div>`;
    elements.info.style.display = 'none';
    elements.downloadPng.disabled = true;
    elements.downloadSvg.disabled = true;
    elements.printBtn.disabled = true;
    currentBarcode = null;
}

// Download PNG
function downloadPNG() {
    if (!currentBarcode) return;
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = currentBarcode.width * 2;
    canvas.height = currentBarcode.height * 2;
    
    const img = new Image();
    const svgBlob = new Blob([currentBarcode.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    
    img.onload = () => {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `barcode-${currentBarcode.data}.png`;
        link.click();
        
        URL.revokeObjectURL(url);
    };
    
    img.src = url;
}

// Download SVG
function downloadSVG() {
    if (!currentBarcode) return;
    
    const blob = new Blob([currentBarcode.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `barcode-${currentBarcode.data}.svg`;
    link.click();
    URL.revokeObjectURL(url);
}

// Print Barcode
function printBarcode() {
    if (!currentBarcode) return;
    window.print();
}

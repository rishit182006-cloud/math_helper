// DOM Elements
const mainDisplay = document.getElementById('main-display');
const historyDisplay = document.getElementById('history-display');
const keys = document.querySelectorAll('.key');
const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

// State
let currentValue = '';
let isRadians = false; // Default to Degrees usually in school calcs, or we can make it toggleable. Let's assume Degrees default for this UI for now, but I added a 'deg' button to toggle.

// Constants
const PI = Math.PI;
const E = Math.E;

// Initialize Theme
const savedTheme = localStorage.getItem('theme') || 'dark';
htmlElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

// Event Listeners
themeToggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// Button Click Handling
keys.forEach(key => {
    key.addEventListener('click', () => {
        const val = key.dataset.val;
        handleInput(val);
    });
});

// Keyboard Support
document.addEventListener('keydown', (e) => {
    const key = e.key;
    
    if (/[0-9]/.test(key)) handleInput(key);
    if (['+', '-', '*', '/', '(', ')', '.', '%', '^'].includes(key)) handleInput(key);
    if (key === 'Enter') handleInput('=');
    if (key === 'Backspace') handleInput('DEL');
    if (key === 'Escape') handleInput('AC');
});

function handleInput(val) {
    // Animation/Feedback could be added here
    
    switch (val) {
        case 'AC':
            currentValue = '';
            updateDisplay();
            historyDisplay.textContent = '';
            break;
        case 'DEL':
            currentValue = currentValue.toString().slice(0, -1);
            updateDisplay();
            break;
        case '=':
            calculate();
            break;
        case 'deg':
            toggleAngleMode();
            break;
        case 'sin':
        case 'cos':
        case 'tan':
        case 'log':
        case 'ln':
        case 'sqrt':
            addToInput(val + '(');
            break;
        case 'pow':
            addToInput('^');
            break;
        case 'fact':
            addToInput('!');
            break;
        case 'inv':
            addToInput('1/'); // Simplified inverse
            break;
        case 'exp':
            addToInput('E');
            break;
        case 'pi':
            addToInput('π');
            break;
        case 'e':
            addToInput('e');
            break;
        case 'ans':
            // Optional: Implement Ans memory
            break;
        case 'rnd':
             addToInput(Math.random().toFixed(4));
             break;
        default:
            addToInput(val);
            break;
    }
}

function addToInput(val) {
    if (currentValue === 'Error' || currentValue === 'Infinity') currentValue = '';
    currentValue += val;
    updateDisplay();
}

function updateDisplay() {
    mainDisplay.value = currentValue;
}

function toggleAngleMode() {
    isRadians = !isRadians;
    const btn = document.querySelector('button[data-val="deg"]');
    btn.textContent = isRadians ? 'Rad' : 'Deg';
}

function calculate() {
    try {
        const expression = parseExpression(currentValue);
        historyDisplay.textContent = currentValue + ' =';
        
        // Safety check: Don't just eval raw input if possible, but for a calc app 'Function' is acceptable if sanitized
        // We replaced symbols to standard JS
        
        const result = new Function('return ' + expression)();
        
        // Float precision fix
        const rounded = Math.round(result * 10000000000) / 10000000000;
        
        currentValue = rounded.toString();
        updateDisplay();
    } catch (e) {
        currentValue = 'Error';
        updateDisplay();
    }
}

function parseExpression(expr) {
    // Replace symbols with JS Math functions
    
    // Handle Factorial (!)
    // This is tricky in regex, simplistic approach: replace number! with factorial(number)
    // A proper parser is better but for this scope we'll try basic substitution or evaluate carefully
    // Since ! is suffix, it's hard to just replace.
    // Let's handle basic replacements first.
    
    let parsed = expr;

    parsed = parsed.replace(/×/g, '*')
                   .replace(/÷/g, '/')
                   .replace(/−/g, '-')
                   .replace(/π/g, 'Math.PI')
                   .replace(/e/g, 'Math.E')
                   .replace(/(\d+)!/g, 'factorial($1)') // Basic factorial for integers directly preceding !
                   .replace(/\^/g, '**')
                   .replace(/sin\(/g, isRadians ? 'Math.sin(' : 'sinDeg(')
                   .replace(/cos\(/g, isRadians ? 'Math.cos(' : 'cosDeg(')
                   .replace(/tan\(/g, isRadians ? 'Math.tan(' : 'tanDeg(')
                   .replace(/log\(/g, 'Math.log10(')
                   .replace(/ln\(/g, 'Math.log(')
                   .replace(/sqrt\(/g, 'Math.sqrt(');

    return parsed;
}

// Helpers for Degree mode
function sinDeg(deg) { return Math.sin(deg * PI / 180); }
function cosDeg(deg) { return Math.cos(deg * PI / 180); }
function tanDeg(deg) { return Math.tan(deg * PI / 180); }

// Basic Factorial - This needs to be available in the strict scope of 'new Function' if we used that, 
// OR we attach it to window/Math. 
// However, 'new Function' creates a function in global scope but doesn't close over this module's scope.
// We can just inline these helpers into the calculation string or make them global.
window.sinDeg = sinDeg;
window.cosDeg = cosDeg;
window.tanDeg = tanDeg;
window.factorial = function(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

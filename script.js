class ScientificCalculator {
    constructor() {
        this.expression = '';
        this.result = '';
        this.answer = 0;
        this.memory = 0;
        this.hasMemory = false;
        this.shiftMode = false;
        this.alphaMode = false;
        this.angleMode = 'DEG';
        this.precision = 10;
        this.soundEnabled = true;
        this.hapticEnabled = true;
        this.history = [];
        
        this.init();
        this.loadSettings();
        this.loadHistory();
    }
    
    init() {
        this.expressionDisplay = document.getElementById('expressionDisplay');
        this.resultDisplay = document.getElementById('resultDisplay');
        this.shiftIndicator = document.getElementById('shiftIndicator');
        this.alphaIndicator = document.getElementById('alphaIndicator');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        this.angleIndicator = document.getElementById('angleIndicator');
        this.historyPanel = document.getElementById('historyPanel');
        this.historyList = document.getElementById('historyList');
        this.settingsModal = document.getElementById('settingsModal');
        
        this.angleIndicator.textContent = this.angleMode;
        this.angleIndicator.classList.add('active');
        
        this.setupEventListeners();
        this.updateDisplay();
    }
    
    setupEventListeners() {
        // Settings
        document.getElementById('angleModeSelect').addEventListener('change', (e) => {
            this.setAngleMode(e.target.value);
        });
        
        document.getElementById('precisionSelect').addEventListener('change', (e) => {
            this.precision = parseInt(e.target.value);
            this.saveSettings();
        });
        
        document.getElementById('soundToggle').addEventListener('change', (e) => {
            this.soundEnabled = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('hapticToggle').addEventListener('change', (e) => {
            this.hapticEnabled = e.target.checked;
            this.saveSettings();
        });
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeSettings();
            }
        });
    }
    
    handleKeyboard(e) {
        const key = e.key;
        
        if (key >= '0' && key <= '9') {
            this.inputNumber(key);
        } else if (key === '+') {
            this.inputOperator('+');
        } else if (key === '-') {
            this.inputOperator('-');
        } else if (key === '*') {
            e.preventDefault();
            this.inputOperator('×');
        } else if (key === '/') {
            e.preventDefault();
            this.inputOperator('÷');
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            this.calculate();
        } else if (key === 'Backspace') {
            e.preventDefault();
            this.backspace();
        } else if (key === 'Escape') {
            this.clearAll();
        } else if (key === '(') {
            this.inputParenthesis('(');
        } else if (key === ')') {
            this.inputParenthesis(')');
        } else if (key === '.') {
            this.inputDecimal();
        } else if (key === '%') {
            this.inputPercent();
        } else if (key === '^') {
            this.inputOperator('^');
        }
    }
    
    setAngleMode(mode) {
        this.angleMode = mode;
        this.angleIndicator.textContent = mode;
        this.saveSettings();
    }
    
    toggleShift() {
        this.shiftMode = !this.shiftMode;
        this.shiftIndicator.classList.toggle('active', this.shiftMode);
        this.playSound();
    }
    
    toggleAlpha() {
        this.alphaMode = !this.alphaMode;
        this.alphaIndicator.classList.toggle('active', this.alphaMode);
        this.playSound();
    }
    
    inputNumber(num) {
        if (this.result && this.expression === '') {
            this.expression = '';
        }
        this.expression += num;
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    inputDecimal() {
        const lastNumber = this.expression.split(/[\+\-\*\/\(\)\^]/).pop();
        if (!lastNumber.includes('.')) {
            this.expression += '.';
        }
        this.playSound();
        this.updateDisplay();
    }
    
    inputOperator(op) {
        if (this.expression === '' && op !== '-') return;
        
        const lastChar = this.expression[this.expression.length - 1];
        if (['+', '-', '×', '÷', '^'].includes(lastChar)) {
            this.expression = this.expression.slice(0, -1);
        }
        
        this.expression += op;
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    inputParenthesis(paren) {
        this.expression += paren;
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    inputPercent() {
        this.expression += '%';
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    inputFraction() {
        this.expression += '(1/';
        this.playSound();
        this.updateDisplay();
    }
    
    toggleSign() {
        const lastNumber = this.expression.match(/-?\d+\.?\d*$/);
        if (lastNumber) {
            const num = lastNumber[0];
            if (num.startsWith('-')) {
                this.expression = this.expression.slice(0, -num.length) + num.slice(1);
            } else {
                this.expression = this.expression.slice(0, -num.length) + '-' + num;
            }
        }
        this.playSound();
        this.updateDisplay();
    }
    
    inputFunction(func) {
        let functionName = func;
        
        if (this.shiftMode) {
            const inverseMap = {
                'sin': 'asin',
                'cos': 'acos',
                'tan': 'atan',
                'sinh': 'asinh',
                'cosh': 'acosh',
                'tanh': 'atanh',
                'log': '10^',
                'ln': 'e^',
                'sqrt': 'cbrt'
            };
            functionName = inverseMap[func] || func;
            this.shiftMode = false;
            this.shiftIndicator.classList.remove('active');
        }
        
        this.expression += functionName + '(';
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    inputPower(power) {
        if (this.shiftMode && power === 2) {
            this.expression += '^3';
            this.shiftMode = false;
            this.shiftIndicator.classList.remove('active');
        } else {
            this.expression += '^' + power;
        }
        this.playSound();
        this.updateDisplay();
    }
    
    inputFactorial() {
        this.expression += '!';
        this.playSound();
        this.updateDisplay();
    }
    
    inputInverse() {
        this.expression += '^(-1)';
        this.playSound();
        this.updateDisplay();
    }
    
    inputConstant(constant) {
        this.expression += constant === 'pi' ? 'π' : 'e';
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    inputExp() {
        this.expression += '×10^';
        this.playSound();
        this.updateDisplay();
    }
    
    inputAns() {
        this.expression += 'ANS';
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }
    
    memoryClear() {
        this.memory = 0;
        this.hasMemory = false;
        this.memoryIndicator.classList.remove('active');
        this.playSound();
    }
    
    memoryRecall() {
        if (this.hasMemory) {
            this.expression += this.memory;
            this.updateDisplay();
        }
        this.playSound();
    }
    
    memoryAdd() {
        const currentValue = parseFloat(this.resultDisplay.textContent) || 0;
        this.memory += currentValue;
        this.hasMemory = true;
        this.memoryIndicator.classList.add('active');
        this.playSound();
    }
    
    memorySubtract() {
        const currentValue = parseFloat(this.resultDisplay.textContent) || 0;
        this.memory -= currentValue;
        this.hasMemory = true;
        this.memoryIndicator.classList.add('active');
        this.playSound();
    }
    
    clearAll() {
        this.expression = '';
        this.result = '';
        this.shiftMode = false;
        this.alphaMode = false;
        this.shiftIndicator.classList.remove('active');
        this.alphaIndicator.classList.remove('active');
        this.playSound();
        this.updateDisplay();
    }
    
    backspace() {
        if (this.expression.length > 0) {
            this.expression = this.expression.slice(0, -1);
        }
        this.playSound();
        this.updateDisplay();
    }
    
    calculate() {
        try {
            const result = this.evaluateExpression(this.expression);
            if (result !== null && !isNaN(result) && isFinite(result)) {
                this.result = this.formatNumber(result);
                this.answer = result;
                this.addHistory(this.expression, this.result);
                this.expression = '';
            } else {
                this.result = 'Math Error';
            }
        } catch (e) {
            this.result = 'Syntax Error';
        }
        this.playSound();
        this.updateDisplay();
    }
    
    evaluateExpression(expr) {
        expr = expr.replace(/ANS/g, this.answer);
        expr = expr.replace(/π/g, Math.PI);
        expr = expr.replace(/\be\b/g, Math.E);
        expr = expr.replace(/×/g, '*');
        expr = expr.replace(/÷/g, '/');
        expr = expr.replace(/%/g, '/100');
        expr = expr.replace(/\^/g, '**');
        
        // Handle implicit multiplication
        expr = expr.replace(/(\d|\))(?=\()/g, '$1*');
        expr = expr.replace(/\)(?=\d)/g, ')*');
        expr = expr.replace(/(\d)(π|e)/g, '$1*$2');
        expr = expr.replace(/(π|e)(\d)/g, '$1*$2');
        
        // Handle functions
        expr = expr.replace(/sin\(/g, `Math.sin(${this.angleMode === 'DEG' ? 'degToRad(' : this.angleMode === 'GRAD' ? 'gradToRad(' : ''}`);
        expr = expr.replace(/cos\(/g, `Math.cos(${this.angleMode === 'DEG' ? 'degToRad(' : this.angleMode === 'GRAD' ? 'gradToRad(' : ''}`);
        expr = expr.replace(/tan\(/g, `Math.tan(${this.angleMode === 'DEG' ? 'degToRad(' : this.angleMode === 'GRAD' ? 'gradToRad(' : ''}`);
        
        expr = expr.replace(/degToRad\(/g, 'degToRad(');
        expr = expr.replace(/gradToRad\(/g, 'gradToRad(');
        
        expr = expr.replace(/asin\(/g, 'radToDeg(Math.asin(');
        expr = expr.replace(/acos\(/g, 'radToDeg(Math.acos(');
        expr = expr.replace(/atan\(/g, 'radToDeg(Math.atan(');
        expr = expr.replace(/sinh\(/g, 'Math.sinh(');
        expr = expr.replace(/cosh\(/g, 'Math.cosh(');
        expr = expr.replace(/tanh\(/g, 'Math.tanh(');
        expr = expr.replace(/sqrt\(/g, 'Math.sqrt(');
        expr = expr.replace(/cbrt\(/g, 'Math.cbrt(');
        expr = expr.replace(/log\(/g, 'Math.log10(');
        expr = expr.replace(/ln\(/g, 'Math.log(');
        expr = expr.replace(/abs\(/g, 'Math.abs(');
        
        // Handle factorial
        expr = expr.replace(/(\d+)!/g, (match, num) => {
            return this.factorial(parseInt(num));
        });
        
        // Define helper functions
        const degToRad = (x) => x * Math.PI / 180;
        const gradToRad = (x) => x * Math.PI / 200;
        const radToDeg = (x) => x * 180 / Math.PI;
        
        // Use Function constructor for evaluation
        const result = new Function('degToRad', 'gradToRad', 'radToDeg', `return ${expr}`)(degToRad, gradToRad, radToDeg);
        return result;
    }
    
    factorial(n) {
        if (n < 0 || n > 170) return NaN;
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }
    
    formatNumber(num) {
        if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-10 && num !== 0)) {
            return num.toExponential(this.precision - 1);
        }
        
        let formatted = num.toPrecision(this.precision);
        formatted = formatted.replace(/\.?0+$/, '');
        
        return formatted;
    }
    
    updateDisplay() {
        this.expressionDisplay.textContent = this.expression || '0';
        this.resultDisplay.textContent = this.result || '';
    }
    
    playSound() {
        if (!this.soundEnabled) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 440;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.1;
            
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
            oscillator.stop(audioContext.currentTime + 0.1);
            
            if (this.hapticEnabled && navigator.vibrate) {
                navigator.vibrate(10);
            }
        } catch (e) {
            // Audio not available
        }
    }
    
    addHistory(expr, result) {
        this.history.unshift({ expr, result });
        if (this.history.length > 20) {
            this.history.pop();
        }
        this.saveHistory();
        this.renderHistory();
    }
    
    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
    }
    
    toggleHistory() {
        this.historyPanel.classList.toggle('visible');
    }
    
    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
    }
    
    loadHistory() {
        const saved = localStorage.getItem('calculatorHistory');
        if (saved) {
            this.history = JSON.parse(saved);
            this.renderHistory();
        }
    }
    
    renderHistory() {
        this.historyList.innerHTML = '';
        this.history.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'history-item';
            
            const exprSpan = document.createElement('span');
            exprSpan.className = 'expr';
            exprSpan.textContent = item.expr;
            
            const resultSpan = document.createElement('span');
            resultSpan.className = 'result';
            resultSpan.textContent = item.result;
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '×';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                this.history.splice(index, 1);
                this.saveHistory();
                this.renderHistory();
            };
            
            div.appendChild(exprSpan);
            div.appendChild(resultSpan);
            div.appendChild(deleteBtn);
            
            div.onclick = () => {
                this.expression = item.expr;
                this.result = '';
                this.updateDisplay();
            };
            
            this.historyList.appendChild(div);
        });
    }
    
    openSettings() {
        this.settingsModal.classList.add('visible');
    }
    
    closeSettings() {
        this.settingsModal.classList.remove('visible');
    }
    
    saveSettings() {
        const settings = {
            angleMode: this.angleMode,
            precision: this.precision,
            soundEnabled: this.soundEnabled,
            hapticEnabled: this.hapticEnabled
        };
        localStorage.setItem('calculatorSettings', JSON.stringify(settings));
    }
    
    loadSettings() {
        const saved = localStorage.getItem('calculatorSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            this.angleMode = settings.angleMode || 'DEG';
            this.precision = settings.precision || 10;
            this.soundEnabled = settings.soundEnabled !== undefined ? settings.soundEnabled : true;
            this.hapticEnabled = settings.hapticEnabled !== undefined ? settings.hapticEnabled : true;
            
            document.getElementById('angleModeSelect').value = this.angleMode;
            document.getElementById('precisionSelect').value = this.precision;
            document.getElementById('soundToggle').checked = this.soundEnabled;
            document.getElementById('hapticToggle').checked = this.hapticEnabled;
        }
    }
}

// Initialize calculator
const calc = new ScientificCalculator();

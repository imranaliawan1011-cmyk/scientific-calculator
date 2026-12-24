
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

        if (this.angleIndicator) {
            this.angleIndicator.textContent = this.angleMode;
            this.angleIndicator.classList.add('active');
        }

        this.setupEventListeners();
        this.updateDisplay();
    }

    setupEventListeners() {
        const angleSelect = document.getElementById('angleModeSelect');
        const precisionSelect = document.getElementById('precisionSelect');
        const soundToggle = document.getElementById('soundToggle');
        const hapticToggle = document.getElementById('hapticToggle');

        if (angleSelect) {
            angleSelect.addEventListener('change', (event) => {
                this.setAngleMode(event.target.value);
            });
        }

        if (precisionSelect) {
            precisionSelect.addEventListener('change', (event) => {
                const value = parseInt(event.target.value, 10);
                if ([6, 8, 10, 12].includes(value)) {
                    this.precision = value;
                    this.saveSettings();
                }
            });
        }

        if (soundToggle) {
            soundToggle.addEventListener('change', (event) => {
                this.soundEnabled = event.target.checked;
                this.saveSettings();
            });
        }

        if (hapticToggle) {
            hapticToggle.addEventListener('change', (event) => {
                this.hapticEnabled = event.target.checked;
                this.saveSettings();
            });
        }

        document.addEventListener('keydown', (event) => {
            this.handleKeyboard(event);
        });
    }

    handleKeyboard(event) {
        // Do not intercept keys while the user is operating a form control.
        const target = event.target;
        if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
            return;
        }

        const key = event.key;

        if (key >= '0' && key <= '9') {
            this.inputNumber(key);
        } else if (key === '+') {
            this.inputOperator('+');
        } else if (key === '-') {
            this.inputOperator('-');
        } else if (key === '*') {
            event.preventDefault();
            this.inputOperator('×');
        } else if (key === '/') {
            event.preventDefault();
            this.inputOperator('÷');
        } else if (key === 'Enter' || key === '=') {
            event.preventDefault();
            this.calculate();
        } else if (key === 'Backspace') {
            event.preventDefault();
            this.backspace();
        } else if (key === 'Escape') {
            if (this.settingsModal && this.settingsModal.classList.contains('visible')) {
                this.closeSettings();
            } else {
                this.clearAll();
            }
        } else if (key === '(' || key === ')') {
            this.inputParenthesis(key);
        } else if (key === '.') {
            this.inputDecimal();
        } else if (key === '%') {
            this.inputPercent();
        } else if (key === '^') {
            this.inputOperator('^');
        }
    }

    setAngleMode(mode) {
        if (!['DEG', 'RAD', 'GRAD'].includes(mode)) {
            return;
        }

        this.angleMode = mode;
        if (this.angleIndicator) {
            this.angleIndicator.textContent = mode;
        }
        this.saveSettings();
    }

    toggleShift() {
        this.shiftMode = !this.shiftMode;
        if (this.shiftIndicator) {
            this.shiftIndicator.classList.toggle('active', this.shiftMode);
        }
        this.playSound();
    }

    toggleAlpha() {
        this.alphaMode = !this.alphaMode;
        if (this.alphaIndicator) {
            this.alphaIndicator.classList.toggle('active', this.alphaMode);
        }
        this.playSound();
    }

    inputNumber(num) {
        if (this.result && this.expression === '') {
            this.expression = '';
        }

        this.expression += String(num);
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }

    inputDecimal() {
        const lastNumber = this.expression.split(/[+\-×÷*/^()%()]/).pop();

        if (!lastNumber.includes('.')) {
            this.expression += lastNumber === '' ? '0.' : '.';
        }

        this.playSound();
        this.updateDisplay();
    }

    inputOperator(operator) {
        if (this.expression === '' && operator !== '-') {
            return;
        }

        const lastCharacter = this.expression[this.expression.length - 1];
        if (['+', '-', '×', '÷', '^'].includes(lastCharacter)) {
            this.expression = this.expression.slice(0, -1);
        }

        this.expression += operator;
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }

    inputParenthesis(parenthesis) {
        this.expression += parenthesis;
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
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }

    toggleSign() {
        const lastNumber = this.expression.match(/-?\d+\.?\d*$/);

        if (lastNumber) {
            const number = lastNumber[0];
            if (number.startsWith('-')) {
                this.expression = this.expression.slice(0, -number.length) + number.slice(1);
            } else {
                this.expression = this.expression.slice(0, -number.length) + '-' + number;
            }
        } else if (this.expression === '') {
            this.expression = '-';
        }

        this.playSound();
        this.updateDisplay();
    }

    inputFunction(func) {
        let functionName = func;

        if (this.shiftMode) {
            const inverseFunctions = {
                sin: 'asin',
                cos: 'acos',
                tan: 'atan',
                sinh: 'asinh',
                cosh: 'acosh',
                tanh: 'atanh',
                log: '10^',
                ln: 'e^',
                sqrt: 'cbrt'
            };

            functionName = inverseFunctions[func] || func;
            this.shiftMode = false;
            if (this.shiftIndicator) {
                this.shiftIndicator.classList.remove('active');
            }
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
            if (this.shiftIndicator) {
                this.shiftIndicator.classList.remove('active');
            }
        } else {
            this.expression += '^' + power;
        }

        this.result = '';
        this.playSound();
        this.updateDisplay();
    }

    inputFactorial() {
        this.expression += '!';
        this.result = '';
        this.playSound();
        this.updateDisplay();
    }

    inputInverse() {
        this.expression += '^(-1)';
        this.result = '';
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
        this.result = '';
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
        if (this.memoryIndicator) {
            this.memoryIndicator.classList.remove('active');
        }
        this.playSound();
    }

    memoryRecall() {
        if (this.hasMemory) {
            this.expression += String(this.memory);
            this.result = '';
            this.updateDisplay();
        }
        this.playSound();
    }

    memoryAdd() {
        const currentValue = parseFloat(this.resultDisplay?.textContent) || 0;
        this.memory += currentValue;
        this.hasMemory = true;
        if (this.memoryIndicator) {
            this.memoryIndicator.classList.add('active');
        }
        this.playSound();
    }

    memorySubtract() {
        const currentValue = parseFloat(this.resultDisplay?.textContent) || 0;
        this.memory -= currentValue;
        this.hasMemory = true;
        if (this.memoryIndicator) {
            this.memoryIndicator.classList.add('active');
        }
        this.playSound();
    }

    clearAll() {
        this.expression = '';
        this.result = '';
        this.shiftMode = false;
        this.alphaMode = false;

        if (this.shiftIndicator) {
            this.shiftIndicator.classList.remove('active');
        }
        if (this.alphaIndicator) {
            this.alphaIndicator.classList.remove('active');
        }

        this.playSound();
        this.updateDisplay();
    }

    backspace() {
        if (this.expression.length > 0) {
            this.expression = this.expression.slice(0, -1);
        }

        this.result = '';
        this.playSound();
        this.updateDisplay();
    }

    calculate() {
        try {
            const calculatedResult = this.evaluateExpression(this.expression);

            if (calculatedResult !== null && Number.isFinite(calculatedResult)) {
                this.result = this.formatNumber(calculatedResult);
                this.answer = calculatedResult;
                this.addHistory(this.expression, this.result);
                this.expression = '';
            } else {
                this.result = 'Math Error';
            }
        } catch (error) {
            this.result = 'Syntax Error';
        }

        this.playSound();
        this.updateDisplay();
    }

    evaluateExpression(expression) {
        if (!expression || !expression.trim()) {
            throw new Error('Empty expression');
        }

        let expr = expression;

        // Replace calculator symbols and stored values.
        expr = expr.replace(/ANS/g, '(' + this.answer + ')');
        expr = expr.replace(/π/g, 'Math.PI');
        expr = expr.replace(/\be\b/g, 'Math.E');
        expr = expr.replace(/×/g, '*');
        expr = expr.replace(/÷/g, '/');
        expr = expr.replace(/%/g, '/100');
        expr = expr.replace(/\^/g, '**');

        // Support common implicit multiplication.
        const functionNames = 'sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|asinh|acosh|atanh|sqrt|cbrt|log|ln|abs';
        expr = expr.replace(new RegExp('(\\d|\\))(?=(?:' + functionNames + ')\\()', 'g'), '$1*');
        expr = expr.replace(/(\d|\))(?=\()/g, '$1*');
        expr = expr.replace(/(\d|\))(?=Math\.(?:PI|E)\b)/g, '$1*');
        expr = expr.replace(/(Math\.(?:PI|E))(?=\d)/g, '$1*');
        expr = expr.replace(/\)(?=\d|Math\.(?:PI|E)\b)/g, ')*');

        // Convert function calls with balanced-parenthesis handling.
        expr = this.transformFunctionCalls(expr);

        // Factorials are supported for non-negative whole numbers.
        expr = expr.replace(/(\d+)!/g, (_match, number) => {
            return String(this.factorial(parseInt(number, 10)));
        });

        // Only allow the characters and identifiers produced by this calculator.
        if (!/^[0-9A-Za-z_.*+\-/()\s]+$/.test(expr)) {
            throw new Error('Invalid expression');
        }

        // Evaluate the normalized mathematical expression.
        const result = new Function('return (' + expr + ');')();
        return result;
    }

    transformFunctionCalls(expression) {
        const supportedFunctions = new Set([
            'sin', 'cos', 'tan',
            'asin', 'acos', 'atan',
            'sinh', 'cosh', 'tanh',
            'asinh', 'acosh', 'atanh',
            'sqrt', 'cbrt', 'log', 'ln', 'abs'
        ]);

        let output = '';
        let index = 0;

        while (index < expression.length) {
            const character = expression[index];

            if (/[A-Za-z]/.test(character)) {
                let end = index + 1;
                while (end < expression.length && /[A-Za-z0-9_]/.test(expression[end])) {
                    end++;
                }

                const name = expression.slice(index, end);
                if (supportedFunctions.has(name) && expression[end] === '(') {
                    let depth = 1;
                    let closingIndex = end + 1;

                    while (closingIndex < expression.length && depth > 0) {
                        if (expression[closingIndex] === '(') depth++;
                        if (expression[closingIndex] === ')') depth--;
                        closingIndex++;
                    }

                    if (depth !== 0) {
                        throw new Error('Missing closing parenthesis');
                    }

                    const argumentText = expression.slice(end + 1, closingIndex - 1);
                    const argument = this.transformFunctionCalls(argumentText);
                    output += this.buildFunctionExpression(name, argument);
                    index = closingIndex;
                    continue;
                }

                output += name;
                index = end;
                continue;
            }

            output += character;
            index++;
        }

        return output;
    }

    buildFunctionExpression(name, argument) {
        const inputInRadians = this.angleMode === 'DEG'
            ? '((' + argument + ')*Math.PI/180)'
            : this.angleMode === 'GRAD'
                ? '((' + argument + ')*Math.PI/200)'
                : '(' + argument + ')';

        const inverseOutput = (mathExpression) => {
            if (this.angleMode === 'DEG') {
                return '((' + mathExpression + ')*180/Math.PI)';
            }
            if (this.angleMode === 'GRAD') {
                return '((' + mathExpression + ')*200/Math.PI)';
            }
            return '(' + mathExpression + ')';
        };

        switch (name) {
            case 'sin': return 'Math.sin(' + inputInRadians + ')';
            case 'cos': return 'Math.cos(' + inputInRadians + ')';
            case 'tan': return 'Math.tan(' + inputInRadians + ')';
            case 'asin': return inverseOutput('Math.asin(' + argument + ')');
            case 'acos': return inverseOutput('Math.acos(' + argument + ')');
            case 'atan': return inverseOutput('Math.atan(' + argument + ')');
            case 'sinh': return 'Math.sinh(' + argument + ')';
            case 'cosh': return 'Math.cosh(' + argument + ')';
            case 'tanh': return 'Math.tanh(' + argument + ')';
            case 'asinh': return 'Math.asinh(' + argument + ')';
            case 'acosh': return 'Math.acosh(' + argument + ')';
            case 'atanh': return 'Math.atanh(' + argument + ')';
            case 'sqrt': return 'Math.sqrt(' + argument + ')';
            case 'cbrt': return 'Math.cbrt(' + argument + ')';
            case 'log': return 'Math.log10(' + argument + ')';
            case 'ln': return 'Math.log(' + argument + ')';
            case 'abs': return 'Math.abs(' + argument + ')';
            default: throw new Error('Unsupported function');
        }
    }

    factorial(number) {
        if (number < 0 || number > 170 || !Number.isInteger(number)) {
            return NaN;
        }
        if (number === 0 || number === 1) {
            return 1;
        }

        let result = 1;
        for (let value = 2; value <= number; value++) {
            result *= value;
        }
        return result;
    }

    formatNumber(number) {
        if (number === 0) {
            return '0';
        }

        let formatted;
        if (Math.abs(number) >= 1e12 || Math.abs(number) < 1e-10) {
            formatted = number.toExponential(this.precision - 1);
        } else {
            formatted = number.toPrecision(this.precision);
        }

        // Remove trailing decimal zeroes without damaging the exponent.
        const parts = formatted.split(/e/i);
        let mantissa = parts[0];
        if (mantissa.includes('.')) {
            mantissa = mantissa.replace(/0+$/, '').replace(/\.$/, '');
        }

        return parts.length > 1 ? mantissa + 'e' + parts[1] : mantissa;
    }

    updateDisplay() {
        if (this.expressionDisplay) {
            this.expressionDisplay.textContent = this.expression || '0';
        }
        if (this.resultDisplay) {
            this.resultDisplay.textContent = this.result || '';
        }
    }

    playSound() {
        if (this.hapticEnabled && navigator.vibrate) {
            navigator.vibrate(10);
        }

        if (!this.soundEnabled) {
            return;
        }

        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) {
                return;
            }

            const audioContext = new AudioContextClass();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.frequency.value = 440;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.1;

            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(
                0.001,
                audioContext.currentTime + 0.1
            );
            oscillator.stop(audioContext.currentTime + 0.1);
            oscillator.onended = () => {
                audioContext.close().catch(() => {});
            };
        } catch (error) {
            // Audio or vibration may not be available on every device.
        }
    }

    addHistory(expression, result) {
        this.history.unshift({ expression, result });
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
        if (this.historyPanel) {
            this.historyPanel.classList.toggle('visible');
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
        } catch (error) {
            // Storage may be disabled or unavailable.
        }
    }

    loadHistory() {
        try {
            const savedHistory = localStorage.getItem('calculatorHistory');
            if (savedHistory) {
                const parsedHistory = JSON.parse(savedHistory);
                this.history = Array.isArray(parsedHistory) ? parsedHistory : [];
                this.renderHistory();
            }
        } catch (error) {
            this.history = [];
        }
    }

    renderHistory() {
        if (!this.historyList) {
            return;
        }

        this.historyList.innerHTML = '';

        this.history.forEach((item, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';

            const expressionSpan = document.createElement('span');
            expressionSpan.className = 'expr';
            expressionSpan.textContent = item.expression ?? item.expr ?? '';

            const resultSpan = document.createElement('span');
            resultSpan.className = 'result';
            resultSpan.textContent = item.result ?? '';

            const deleteButton = document.createElement('button');
            deleteButton.className = 'delete-btn';
            deleteButton.textContent = '×';
            deleteButton.setAttribute('aria-label', 'Delete calculation');
            deleteButton.onclick = (event) => {
                event.stopPropagation();
                this.history.splice(index, 1);
                this.saveHistory();
                this.renderHistory();
            };

            historyItem.appendChild(expressionSpan);
            historyItem.appendChild(resultSpan);
            historyItem.appendChild(deleteButton);

            historyItem.onclick = () => {
                this.expression = item.expression ?? item.expr ?? '';
                this.result = '';
                this.updateDisplay();
            };

            this.historyList.appendChild(historyItem);
        });
    }

    openSettings() {
        if (this.settingsModal) {
            this.settingsModal.classList.add('visible');
        }
    }

    closeSettings() {
        if (this.settingsModal) {
            this.settingsModal.classList.remove('visible');
        }
    }

    saveSettings() {
        const settings = {
            angleMode: this.angleMode,
            precision: this.precision,
            soundEnabled: this.soundEnabled,
            hapticEnabled: this.hapticEnabled
        };

        try {
            localStorage.setItem('calculatorSettings', JSON.stringify(settings));
        } catch (error) {
            // Storage may be disabled or unavailable.
        }
    }

    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('calculatorSettings');
            if (!savedSettings) {
                return;
            }

            const settings = JSON.parse(savedSettings);
            this.angleMode = ['DEG', 'RAD', 'GRAD'].includes(settings.angleMode)
                ? settings.angleMode
                : 'DEG';

            const savedPrecision = parseInt(settings.precision, 10);
            this.precision = [6, 8, 10, 12].includes(savedPrecision)
                ? savedPrecision
                : 10;

            this.soundEnabled = settings.soundEnabled !== false;
            this.hapticEnabled = settings.hapticEnabled !== false;

            const angleSelect = document.getElementById('angleModeSelect');
            const precisionSelect = document.getElementById('precisionSelect');
            const soundToggle = document.getElementById('soundToggle');
            const hapticToggle = document.getElementById('hapticToggle');

            if (angleSelect) angleSelect.value = this.angleMode;
            if (precisionSelect) precisionSelect.value = String(this.precision);
            if (soundToggle) soundToggle.checked = this.soundEnabled;
            if (hapticToggle) hapticToggle.checked = this.hapticEnabled;
            if (this.angleIndicator) this.angleIndicator.textContent = this.angleMode;
        } catch (error) {
            // Keep the default settings if saved data cannot be read.
        }
    }
}

// Initialize the calculator after the page has loaded.
const calc = new ScientificCalculator();

/* ==========================================
   PASSGUARD: CORE APPLICATION LOGIC
   ========================================== */

// Common word list for memorable passphrase generation (100 secure words)
const wordList = [
    "gravity", "nebula", "quantum", "matrix", "shield", "vortex", "cascade", "photon", 
    "pulsar", "shadow", "cyber", "glitch", "beacon", "kernel", "binary", "system", 
    "fusion", "crypto", "cipher", "aurora", "comet", "hazard", "orbit", "vector", 
    "horizon", "nexus", "prism", "summit", "galaxy", "specter", "phantom", "echo", 
    "sonic", "plasma", "static", "velocity", "zenith", "apex", "vertex", "pixel", 
    "circuit", "element", "carbon", "silicon", "cobalt", "helium", "reactor", "magnet", 
    "radar", "sonar", "signal", "beacon", "sensor", "optical", "digital", "analog", 
    "cosmic", "stellar", "nebular", "lunar", "solar", "meteor", "asteroid", "eclipse", 
    "gravity", "quantum", "friction", "kinetic", "thermal", "magnetic", "fission", "fusion", 
    "entropy", "absolute", "infinity", "dimension", "anomaly", "catalyst", "cortex", "vortex", 
    "tundra", "glacier", "canyon", "monolith", "obelisk", "pyramid", "citadel", "fortress", 
    "bastion", "sanctuary", "haven", "refuge", "beacon", "sentry", "warden", "sentinel"
];

// Top 50 most common passwords to flag instantly
const commonPasswords = [
    "123456", "password", "123456789", "qwerty", "12345678", "111111", "1234567", 
    "12345", "1234567890", "1234567890", "1234", "password123", "admin", "admin123", 
    "letmein", "welcome", "hello", "monkey", "charlie", "123321", "iloveyou", 
    "sunshine", "princess", "football", "shadow", "michael", "jessica", "computer", 
    "qwertyuiop", "asdfghjkl", "zxcvbnm", "login", "root", "secret", "default", 
    "master", "superman", "batman", "starwars", "security", "pass123", "letmeout",
    "mustang", "killer", "dragon", "soccer", "baseball", "joshua", "mariah", "hunter"
];

// DOM Elements
const passwordInput = document.getElementById('password-input');
const togglePasswordBtn = document.getElementById('toggle-password-btn');
const clearPasswordBtn = document.getElementById('clear-password-btn');
const strengthEvaluation = document.getElementById('strength-evaluation');
const strengthPercentage = document.getElementById('strength-percentage');
const meterSegments = document.getElementById('meter-segments').children;
const quickCrackTime = document.getElementById('quick-crack-time');
const entropyValue = document.getElementById('entropy-value');

// Crack Times DOM Elements
const crackTimeConsumer = document.getElementById('crack-time-consumer');
const crackTimeGpu = document.getElementById('crack-time-gpu');
const crackTimeSuper = document.getElementById('crack-time-super');

// Checklist DOM Elements
const chkLength = document.getElementById('chk-length');
const chkMix = document.getElementById('chk-mix');
const chkPattern = document.getElementById('chk-pattern');
const chkCommon = document.getElementById('chk-common');
const chkBreach = document.getElementById('chk-breach');

// Generator DOM Elements
const tabPass = document.getElementById('tab-pass');
const tabPhrase = document.getElementById('tab-phrase');
const passControls = document.getElementById('pass-controls');
const phraseControls = document.getElementById('phrase-controls');
const generateBtn = document.getElementById('generate-btn');
const generatedOutput = document.getElementById('generated-output');
const copyBtn = document.getElementById('copy-btn');
const copyTooltip = document.getElementById('copy-tooltip');

// Slider Values DOM Elements
const genLength = document.getElementById('gen-length');
const lengthVal = document.getElementById('length-val');
const genWords = document.getElementById('gen-words');
const wordsVal = document.getElementById('words-val');

// Generator Options DOM Elements
const genUpper = document.getElementById('gen-upper');
const genLower = document.getElementById('gen-lower');
const genNum = document.getElementById('gen-num');
const genSym = document.getElementById('gen-sym');

const genWordSep = document.getElementById('gen-word-sep');
const genWordCap = document.getElementById('gen-word-cap');
const genWordNum = document.getElementById('gen-word-num');

// Breach Alert DOM Elements
const breachAlertBox = document.getElementById('breach-alert-box');
const breachHeadline = document.getElementById('breach-headline');
const breachDesc = document.getElementById('breach-desc');
const breachIcon = document.getElementById('breach-icon');
const breachLoader = document.getElementById('breach-loader');

// Advice DOM Element
const adviceContent = document.getElementById('advice-content');

// App Variables
let activeTab = 'pass'; // 'pass' or 'phrase'
let breachTimeout = null;
let currentBreachCount = null;

// Initialize Lucide Icons
lucide.createIcons();

/* ==========================================
   PASSWORD ANALYZER LOGIC
   ========================================== */

// Event Listeners for Password Input
passwordInput.addEventListener('input', () => {
    const pwd = passwordInput.value;
    
    // Clear check when empty
    if (pwd.length === 0) {
        resetUI();
        return;
    }

    // Toggle clear button visibility
    clearPasswordBtn.style.opacity = pwd.length > 0 ? '1' : '0';

    // Run synchronous security analysis
    analyzePassword(pwd);

    // Debounce HaveIBeenPwned API checking (delay of 600ms)
    clearTimeout(breachTimeout);
    setBreachLoadingState();
    breachTimeout = setTimeout(() => {
        checkBreachAPI(pwd);
    }, 60000 / 100); // 600ms
});

// Reset UI when empty
function resetUI() {
    passwordInput.value = '';
    clearPasswordBtn.style.opacity = '0';
    strengthEvaluation.textContent = 'No Password';
    strengthEvaluation.style.color = 'var(--text-muted)';
    strengthPercentage.textContent = '0%';
    
    for (let segment of meterSegments) {
        segment.className = 'segment';
    }

    entropyValue.textContent = '0 bits';
    quickCrackTime.textContent = 'Instant';

    crackTimeConsumer.textContent = 'Instant';
    crackTimeConsumer.className = 'crack-time-val';
    crackTimeGpu.textContent = 'Instant';
    crackTimeGpu.className = 'crack-time-val';
    crackTimeSuper.textContent = 'Instant';
    crackTimeSuper.className = 'crack-time-val';

    // Reset checklist icons to default
    resetChecklist();

    // Reset Breach Box
    breachAlertBox.className = 'breach-status-alert idly';
    breachHeadline.textContent = 'Not Checked';
    breachDesc.textContent = 'Enter a password to perform a secure zero-knowledge breach check.';
    currentBreachCount = null;
    breachLoader.className = 'breach-loader hidden';

    // Reset advice
    adviceContent.innerHTML = `
        <div class="advice-initial">
            <i data-lucide="info" class="info-icon"></i>
            <p>Analyze a password or generate one to see custom security advice and threat mitigations.</p>
        </div>
    `;
    lucide.createIcons();
}

function resetChecklist() {
    const listItems = [chkLength, chkMix, chkPattern, chkCommon, chkBreach];
    listItems.forEach(li => {
        li.className = '';
        const icon = li.querySelector('.chk-icon');
        icon.setAttribute('data-lucide', 'circle-dashed');
    });
    lucide.createIcons();
}

// Set loading visual cues for HaveIBeenPwned API check
function setBreachLoadingState() {
    breachLoader.className = 'breach-loader loading';
}

// Secure SHA-1 computation using WebCrypto
async function computeSHA1(str) {
    const buffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-1', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

// Secure Zero-Knowledge HaveIBeenPwned lookup
async function checkBreachAPI(password) {
    if (!password) return;

    try {
        const fullHash = await computeSHA1(password);
        const prefix = fullHash.substring(0, 5);
        const suffix = fullHash.substring(5);

        // Fetch using range queries
        const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
        
        if (!response.ok) {
            throw new Error('Could not contact PwnedPasswords API.');
        }

        const data = await response.text();
        const lines = data.split('\n');
        
        let found = false;
        let count = 0;

        for (let line of lines) {
            const [hashPart, occurrences] = line.split(':');
            if (hashPart.trim() === suffix) {
                found = true;
                count = parseInt(occurrences, 10);
                break;
            }
        }

        currentBreachCount = count;
        updateBreachUI(found, count);
    } catch (err) {
        console.error('Breach Check Failure: ', err);
        // Silently fail or update status with warning
        breachAlertBox.className = 'breach-status-alert warning';
        breachHeadline.textContent = 'API Connection Failed';
        breachDesc.textContent = 'Could not verify breach status due to network limitations.';
        updateChecklistItem(chkBreach, 'warning');
    } finally {
        breachLoader.className = 'breach-loader hidden';
    }
}

// Update UI depending on Breach status
function updateBreachUI(isBreached, count) {
    if (isBreached) {
        breachAlertBox.className = 'breach-status-alert danger';
        breachHeadline.textContent = 'EXPOSED IN BREACH';
        breachDesc.textContent = `This password has been seen ${count.toLocaleString()} times in public data leaks. Change it!`;
        updateChecklistItem(chkBreach, 'failed');
        
        // Lower overall score due to breach exposure
        analyzePassword(passwordInput.value, true);
    } else {
        breachAlertBox.className = 'breach-status-alert safe';
        breachHeadline.textContent = 'No Exposure Detected';
        breachDesc.textContent = 'This credential does not appear in any known public database breaches.';
        updateChecklistItem(chkBreach, 'passed');
        
        // Re-analyze password normally
        analyzePassword(passwordInput.value, false);
    }
}

// Helper to set checklist states
function updateChecklistItem(item, status) {
    const icon = item.querySelector('.chk-icon');
    if (status === 'passed') {
        item.className = 'passed';
        icon.setAttribute('data-lucide', 'check-circle-2');
    } else if (status === 'failed') {
        item.className = 'failed';
        icon.setAttribute('data-lucide', 'x-circle');
    } else if (status === 'warning') {
        item.className = 'failed';
        icon.setAttribute('data-lucide', 'alert-circle');
    }
    lucide.createIcons();
}

// Main Password Security Analyzer
function analyzePassword(pwd, isExposed = false) {
    if (!pwd) return;

    // 1. Gather properties
    const len = pwd.length;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSymbol = /[^A-Za-z0-9]/.test(pwd);

    // 2. Character Set Pool Size (R)
    let poolSize = 0;
    if (hasLower) poolSize += 26;
    if (hasUpper) poolSize += 26;
    if (hasNumber) poolSize += 10;
    if (hasSymbol) poolSize += 33; // Standard symbols count

    // Default to at least 1 if character doesn't fit standard pool
    if (poolSize === 0) poolSize = 1;

    // 3. Shannon Entropy: E = L * log2(R)
    let entropy = len * Math.log2(poolSize);

    // 4. Pattern checks
    // Check repeating sequences (e.g. aaa, 1111)
    const hasRepetition = /(.)\1{2,}/.test(pwd);

    // Check sequential progressions (e.g., abc, 1234, qwerty)
    const isCommonPattern = checkKeyboardPatterns(pwd);

    // Check common password list
    const isCommon = commonPasswords.includes(pwd.toLowerCase());

    // Deduct entropy for severe pattern weaknesses
    if (hasRepetition) entropy = Math.max(entropy - 12, 5);
    if (isCommonPattern) entropy = Math.max(entropy - 20, 5);
    if (isCommon) entropy = 4; // Flat entropy for top listed passwords

    // Format entropy output
    const roundedEntropy = Math.round(entropy);
    entropyValue.textContent = `${roundedEntropy} bits`;

    // 5. Compute Crack Times based on guessing speed
    const combinations = Math.pow(2, entropy);
    
    // Guessing speeds
    const speedConsumer = 1e7;   // 10M guesses/sec
    const speedGpu = 1e11;        // 100B guesses/sec
    const speedSuper = 1e13;      // 10T guesses/sec

    const secConsumer = combinations / speedConsumer;
    const secGpu = combinations / speedGpu;
    const secSuper = combinations / speedSuper;

    // Update estimated time in HTML
    crackTimeConsumer.textContent = formatTime(secConsumer);
    crackTimeGpu.textContent = formatTime(secGpu);
    crackTimeSuper.textContent = formatTime(secSuper);

    // Set styling class for crack time columns
    setCrackTimeClass(crackTimeConsumer, secConsumer);
    setCrackTimeClass(crackTimeGpu, secGpu);
    setCrackTimeClass(crackTimeSuper, secSuper);

    // Set quick display (uses GPU rig speed as intermediate threat baseline)
    quickCrackTime.textContent = formatTime(secGpu);

    // 6. Update Checklist UI
    // Length check
    updateChecklistItem(chkLength, len >= 12 ? 'passed' : 'failed');
    
    // Mix check
    const classesCount = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
    updateChecklistItem(chkMix, classesCount >= 3 ? 'passed' : 'failed');

    // Patterns check
    updateChecklistItem(chkPattern, (!hasRepetition && !isCommonPattern) ? 'passed' : 'failed');

    // Common check
    updateChecklistItem(chkCommon, !isCommon ? 'passed' : 'failed');

    // HIBP check
    if (isExposed) {
        updateChecklistItem(chkBreach, 'failed');
    } else if (currentBreachCount === 0) {
        updateChecklistItem(chkBreach, 'passed');
    } else {
        // Keeps dashed circle until api finishes
    }

    // 7. Overall Strength & Meter Segments
    let score = 0; // scale 0 to 5
    if (roundedEntropy > 0) {
        if (roundedEntropy < 30) score = 1;
        else if (roundedEntropy < 52) score = 2;
        else if (roundedEntropy < 72) score = 3;
        else if (roundedEntropy < 92) score = 4;
        else score = 5;
    }

    // Adjust score downward if common, breached, or too short
    if (isCommon || isExposed) {
        score = Math.min(score, 1);
    } else if (len < 8) {
        score = Math.min(score, 1);
    }

    // Calculate percentage display
    const percentage = Math.min(score * 20, 100);
    strengthPercentage.textContent = `${percentage}%`;

    // Apply Segment Colors
    let activeClass = '';
    let statusText = '';
    let statusColor = '';

    switch (score) {
        case 0:
            statusText = 'No Password';
            statusColor = 'var(--text-muted)';
            break;
        case 1:
            statusText = 'Very Weak';
            statusColor = 'var(--color-danger)';
            activeClass = 'active-weak';
            break;
        case 2:
            statusText = 'Weak';
            statusColor = 'var(--color-warning)';
            activeClass = 'active-warn';
            break;
        case 3:
            statusText = 'Moderate';
            statusColor = 'var(--color-info)';
            activeClass = 'active-info';
            break;
        case 4:
            statusText = 'Strong';
            statusColor = 'var(--color-safe)';
            activeClass = 'active-safe';
            break;
        case 5:
            statusText = 'Hardened';
            statusColor = 'var(--color-safe)';
            activeClass = 'active-safe';
            break;
    }

    strengthEvaluation.textContent = statusText;
    strengthEvaluation.style.color = statusColor;

    for (let i = 0; i < meterSegments.length; i++) {
        if (i < score) {
            meterSegments[i].className = `segment ${activeClass}`;
        } else {
            meterSegments[i].className = 'segment';
        }
    }

    // 8. Generate security recommendation advice
    generateAdvice(pwd, len, classesCount, isCommon, hasRepetition, isCommonPattern, isExposed);
}

// Convert entropy to visual crack time classes
function setCrackTimeClass(element, seconds) {
    element.className = 'crack-time-val';
    if (seconds < 60) {
        element.classList.add('dangerous');
    } else if (seconds < 86400 * 30) { // < 30 days
        element.classList.add('warning');
    } else if (seconds < 86400 * 365 * 10) { // < 10 years
        element.classList.add('moderate');
    } else {
        element.classList.add('secure');
    }
}

// Format Seconds into readable intervals
function formatTime(seconds) {
    if (seconds < 0.1) return "Instant";
    if (seconds < 1) return "< 1 second";
    if (seconds < 60) return `${Math.round(seconds)} sec`;
    
    const minutes = seconds / 60;
    if (minutes < 60) return `${Math.round(minutes)} min`;
    
    const hours = minutes / 60;
    if (hours < 24) return `${Math.round(hours)} hrs`;
    
    const days = hours / 24;
    if (days < 365) return `${Math.round(days)} days`;
    
    const years = days / 365;
    if (years < 100) return `${Math.round(years)} yrs`;
    
    const centuries = years / 100;
    if (centuries < 10000) return `${Math.round(centuries).toLocaleString()} centuries`;
    
    return "Eons (1M+ yrs)";
}

// Search for common keyboard walks and repeating letters
function checkKeyboardPatterns(str) {
    const cleanStr = str.toLowerCase();
    const walks = [
        "qwerty", "asdfgh", "zxcvbn", "qwertz", "azerty", 
        "123456", "234567", "345678", "456789", "567890",
        "abcdef", "bcdefg", "cdefgh", "defghi", "efghij", 
        "fghijk", "ghijkl", "hijkmn", "abcdefghijklmnopqrstuvwxyz"
    ];
    
    for (let walk of walks) {
        if (cleanStr.includes(walk) || walk.includes(cleanStr) && cleanStr.length >= 3) {
            return true;
        }
    }
    return false;
}

// Generate Security Recommendations based on active issues
function generateAdvice(pwd, length, classesCount, isCommon, hasRepetition, isCommonPattern, isExposed) {
    let html = '<div class="advice-list">';
    let items = [];

    if (isExposed) {
        items.push({
            type: 'danger',
            icon: 'shield-alert',
            title: 'Leaked Password Detected',
            desc: 'This exact password was found in a public data breach. Botnets and credential stuffing tools can compromise your accounts instantly. Do not use this.'
        });
    }

    if (isCommon) {
        items.push({
            type: 'danger',
            icon: 'alert-triangle',
            title: 'Extremely Common Password',
            desc: 'This password is on common dictionary lists. Hackers check these within milliseconds of commencing an attack.'
        });
    }

    if (length < 12) {
        items.push({
            type: 'warning',
            icon: 'scaling',
            title: 'Increase Character Length',
            desc: `Your password is only ${length} characters. Exponential cracking math means adding just 4-5 characters increases security by billions of times.`
        });
    }

    if (classesCount < 3) {
        items.push({
            type: 'warning',
            icon: 'sparkles',
            title: 'Use Diverse Characters',
            desc: 'Mix uppercase, lowercase letters, numbers, and symbol elements to double your password’s security entropy.'
        });
    }

    if (hasRepetition || isCommonPattern) {
        items.push({
            type: 'warning',
            icon: 'git-merge',
            title: 'Avoid Obvious Keyboard Patterns',
            desc: 'Sequence patterns (like "123", "abc") or repeating characters ("aaa") are heavily indexed by modern GPU hacking configurations.'
        });
    }

    if (items.length === 0) {
        items.push({
            type: 'safe',
            icon: 'check-circle-2',
            title: 'Strong Security Posture',
            desc: 'This password exceeds standard complexity goals! Keep it safe by saving it in a secure password manager and enabling 2FA.'
        });
    } else if (items.length <= 2 && !isExposed && !isCommon) {
        items.push({
            type: 'info',
            icon: 'help-circle',
            title: 'General Recommendation',
            desc: 'Use memorable 4-word passphrases instead of complex short passwords to improve both readability and crack times.'
        });
    }

    items.forEach(item => {
        html += `
            <div class="advice-item ${item.type}">
                <i data-lucide="${item.icon}"></i>
                <div class="advice-item-text">
                    <h4>${item.title}</h4>
                    <p>${item.desc}</p>
                </div>
            </div>
        `;
    });

    html += '</div>';
    adviceContent.innerHTML = html;
    lucide.createIcons();
}

/* ==========================================
   PASSWORD GENERATOR LOGIC
   ========================================== */

// Tabs Switching
tabPass.addEventListener('click', () => {
    activeTab = 'pass';
    tabPass.classList.add('active');
    tabPhrase.classList.remove('active');
    passControls.classList.remove('hidden');
    phraseControls.classList.add('hidden');
});

tabPhrase.addEventListener('click', () => {
    activeTab = 'phrase';
    tabPhrase.classList.add('active');
    tabPass.classList.remove('active');
    phraseControls.classList.remove('hidden');
    passControls.classList.add('hidden');
});

// Slider events
genLength.addEventListener('input', () => {
    lengthVal.textContent = genLength.value;
});

genWords.addEventListener('input', () => {
    wordsVal.textContent = genWords.value;
});

// Generator Button Click
generateBtn.addEventListener('click', () => {
    let credential = '';
    
    if (activeTab === 'pass') {
        credential = generateRandomPassword();
    } else {
        credential = generatePassphrase();
    }

    generatedOutput.textContent = credential;
    generatedOutput.classList.remove('placeholder');

    // Automatically analyze the newly generated credential
    passwordInput.value = credential;
    passwordInput.dispatchEvent(new Event('input'));
});

// Cryptographically Secure Password Generator
function generateRandomPassword() {
    const length = parseInt(genLength.value, 10);
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;':\",./<>?";

    let chars = "";
    let mandatoryChars = [];

    if (genUpper.checked) {
        chars += upper;
        mandatoryChars.push(getRandomChar(upper));
    }
    if (genLower.checked) {
        chars += lower;
        mandatoryChars.push(getRandomChar(lower));
    }
    if (genNum.checked) {
        chars += numbers;
        mandatoryChars.push(getRandomChar(numbers));
    }
    if (genSym.checked) {
        chars += symbols;
        mandatoryChars.push(getRandomChar(symbols));
    }

    // Default to lowercase if no character classes checked
    if (chars.length === 0) {
        chars = lower;
        mandatoryChars.push(getRandomChar(lower));
    }

    let password = [];
    // Inject mandatory characters to ensure all criteria met
    for (let char of mandatoryChars) {
        password.push(char);
    }

    // Fill remaining spots securely
    const remaining = length - password.length;
    const randomBuffer = new Uint32Array(remaining);
    window.crypto.getRandomValues(randomBuffer);

    for (let i = 0; i < remaining; i++) {
        const randomIndex = randomBuffer[i] % chars.length;
        password.push(chars[randomIndex]);
    }

    // Shuffle the result array to mix mandatory placement
    return shuffleArray(password).join('');
}

// Cryptographically Secure Passphrase Generator (Diceware style)
function generatePassphrase() {
    const numWords = parseInt(genWords.value, 10);
    const capitalize = genWordCap.checked;
    const addNumber = genWordNum.checked;
    const useHyphen = genWordSep.checked;

    let selectedWords = [];
    const randomBuffer = new Uint32Array(numWords);
    window.crypto.getRandomValues(randomBuffer);

    for (let i = 0; i < numWords; i++) {
        let word = wordList[randomBuffer[i] % wordList.length];
        if (capitalize) {
            word = word.charAt(0).toUpperCase() + word.slice(1);
        }
        selectedWords.push(word);
    }

    let result = selectedWords.join(useHyphen ? '-' : ' ');

    if (addNumber) {
        const randNumBuffer = new Uint8Array(1);
        window.crypto.getRandomValues(randNumBuffer);
        const randomNum = (randNumBuffer[0] % 90) + 10; // 2-digit number (10-99)
        result += (useHyphen ? '-' : '') + randomNum;
    }

    return result;
}

// Helpers for secure selections
function getRandomChar(str) {
    const randomBuffer = new Uint32Array(1);
    window.crypto.getRandomValues(randomBuffer);
    return str[randomBuffer[0] % str.length];
}

function shuffleArray(array) {
    const shuffled = [...array];
    const randomBuffer = new Uint32Array(shuffled.length);
    window.crypto.getRandomValues(randomBuffer);

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = randomBuffer[i] % (i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/* ==========================================
   INPUT ACTIONS & INTERACTION HELPERS
   ========================================== */

// Toggle Password Visibility
togglePasswordBtn.addEventListener('click', () => {
    const icon = togglePasswordBtn.querySelector('i');
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.setAttribute('data-lucide', 'eye-off');
    } else {
        passwordInput.type = 'password';
        icon.setAttribute('data-lucide', 'eye');
    }
    lucide.createIcons();
});

// Clear Password Input
clearPasswordBtn.addEventListener('click', () => {
    resetUI();
});

// Copy to Clipboard Event
copyBtn.addEventListener('click', () => {
    const text = generatedOutput.textContent;
    if (generatedOutput.classList.contains('placeholder') || !text) return;

    navigator.clipboard.writeText(text).then(() => {
        // Show tooltip visual cue
        copyTooltip.textContent = "Copied!";
        copyBtn.style.color = "var(--color-safe)";
        copyBtn.style.borderColor = "var(--color-safe)";
        
        setTimeout(() => {
            copyTooltip.textContent = "Copy";
            copyBtn.style.color = "var(--text-secondary)";
            copyBtn.style.borderColor = "var(--border-card)";
        }, 1500);
    }).catch(err => {
        console.error('Clipboard copy failed: ', err);
    });
});

// Load settings from local storage or set defaults
const defaultSettings = {
    inputRate: 0.10, // $ per 1M tokens
    outputRate: 0.40, // $ per 1M tokens
    contextWindow: 32767, // tokens
    maxOutput: 8192 // tokens
};

let settings = JSON.parse(localStorage.getItem('settings')) || defaultSettings;

// Save settings to local storage
function saveSettings() {
    localStorage.setItem('settings', JSON.stringify(settings));
}

// Load history from local storage
let history = JSON.parse(localStorage.getItem('tokenUsageHistory')) || [];

// Function to calculate tokens (1 token ≈ 4 characters)
function calculateTokens(text) {
    return Math.ceil(text.length / 4);
}

// Function to estimate output tokens (heuristic: 50% of input tokens, capped at maxOutput)
function estimateOutputTokens(inputTokens) {
    const estimated = Math.floor(inputTokens * 0.5);
    return Math.min(estimated, settings.maxOutput);
}

// Function to calculate cost
function calculateCost(inputTokens, outputTokens) {
    const inputCost = (inputTokens / 1_000_000) * settings.inputRate;
    const outputCost = (outputTokens / 1_000_000) * settings.outputRate;
    return (inputCost + outputCost).toFixed(2);
}

// Main page logic
if (document.getElementById('calculateBtn')) {
    const calculateBtn = document.getElementById('calculateBtn');
    const promptInput = document.getElementById('prompt');
    const resultsDiv = document.getElementById('results');
    const inputTokensSpan = document.getElementById('inputTokens');
    const outputTokensSpan = document.getElementById('outputTokens');
    const totalTokensSpan = document.getElementById('totalTokens');
    const costEstimateSpan = document.getElementById('costEstimate');
    const warningDiv = document.getElementById('warning');
    const contextLimitSpan = document.getElementById('contextLimit');

    calculateBtn.addEventListener('click', () => {
        const promptText = promptInput.value.trim();
        if (!promptText) {
            alert('Please enter a prompt.');
            return;
        }

        // Calculate tokens
        const inputTokens = calculateTokens(promptText);
        const outputTokens = estimateOutputTokens(inputTokens);
        const totalTokens = inputTokens + outputTokens;
        const cost = calculateCost(inputTokens, outputTokens);

        // Update UI
        inputTokensSpan.textContent = inputTokens;
        outputTokensSpan.textContent = outputTokens;
        totalTokensSpan.textContent = totalTokens;
        costEstimateSpan.textContent = cost;
        contextLimitSpan.textContent = settings.contextWindow;

        // Show warning if input exceeds context window
        if (inputTokens > settings.contextWindow) {
            warningDiv.classList.remove('hidden');
        } else {
            warningDiv.classList.add('hidden');
        }

        resultsDiv.classList.remove('hidden');

        // Save to history
        history.push({
            timestamp: new Date().toLocaleString(),
            prompt: promptText,
            inputTokens,
            outputTokens,
            totalTokens,
            cost
        });
        localStorage.setItem('tokenUsageHistory', JSON.stringify(history));
    });
}

// History page logic
if (document.getElementById('historyList')) {
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');

    function renderHistory() {
        historyList.innerHTML = '';
        if (history.length === 0) {
            historyList.innerHTML = '<p class="text-gray-600">No history available.</p>';
            return;
        }

        history.forEach(entry => {
            const entryDiv = document.createElement('div');
            entryDiv.className = 'history-entry';
            entryDiv.innerHTML = `
                <p><span class="font-medium">Timestamp:</span> ${entry.timestamp}</p>
                <p><span class="font-medium">Prompt:</span> ${entry.prompt}</p>
                <p><span class="font-medium">Input Tokens:</span> ${entry.inputTokens}</p>
                <p><span class="font-medium">Output Tokens:</span> ${entry.outputTokens}</p>
                <p><span class="font-medium">Total Tokens:</span> ${entry.totalTokens}</p>
                <p><span class="font-medium">Cost:</span> $${entry.cost}</p>
            `;
            historyList.appendChild(entryDiv);
        });
    }

    renderHistory();

    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the history?')) {
            history = [];
            localStorage.setItem('tokenUsageHistory', JSON.stringify(history));
            renderHistory();
        }
    });
}

// Settings page logic
if (document.getElementById('saveSettingsBtn')) {
    const inputRateInput = document.getElementById('inputRate');
    const outputRateInput = document.getElementById('outputRate');
    const contextWindowInput = document.getElementById('contextWindow');
    const maxOutputInput = document.getElementById('maxOutput');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');

    // Load current settings
    inputRateInput.value = settings.inputRate;
    outputRateInput.value = settings.outputRate;
    contextWindowInput.value = settings.contextWindow;
    maxOutputInput.value = settings.maxOutput;

    saveSettingsBtn.addEventListener('click', () => {
        settings.inputRate = parseFloat(inputRateInput.value) || defaultSettings.inputRate;
        settings.outputRate = parseFloat(outputRateInput.value) || defaultSettings.outputRate;
        settings.contextWindow = parseInt(contextWindowInput.value) || defaultSettings.contextWindow;
        settings.maxOutput = parseInt(maxOutputInput.value) || defaultSettings.maxOutput;

        saveSettings();
        alert('Settings saved successfully!');
    });
}
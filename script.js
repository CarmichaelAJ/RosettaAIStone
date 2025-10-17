// Translation API endpoint
const TRANSLATION_API = 'https://api.mymemory.translated.net/get';

// Store transcript entries
let transcriptData = [];

// Speech recognition setup
let recognition;
let isRecording = false;

// DOM elements
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const statusText = document.getElementById('statusText');
const languageDetected = document.getElementById('languageDetected');
const transcript = document.getElementById('transcript');
const clearBtn = document.getElementById('clearBtn');
const exportEnglish = document.getElementById('exportEnglish');
const exportMandarin = document.getElementById('exportMandarin');

// Initialize speech recognition
function initSpeechRecognition() {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
        return false;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        isRecording = true;
        statusText.textContent = '🎤 Recording...';
        statusText.classList.add('recording');
        startBtn.disabled = true;
        stopBtn.disabled = false;
    };

    recognition.onresult = async (event) => {
        const results = event.results;
        const lastResult = results[results.length - 1];
        
        if (lastResult.isFinal) {
            const spokenText = lastResult[0].transcript.trim();
            
            if (spokenText) {
                // Detect language
                const detectedLang = await detectLanguage(spokenText);
                languageDetected.textContent = `Detected: ${getLanguageName(detectedLang)}`;
                
                // Translate to English and Mandarin
                const englishTranslation = detectedLang === 'en' ? spokenText : await translate(spokenText, detectedLang, 'en');
                const mandarinTranslation = detectedLang === 'zh' ? spokenText : await translate(spokenText, detectedLang, 'zh');
                
                // Add to transcript
                addTranscriptEntry(spokenText, englishTranslation, mandarinTranslation, detectedLang);
            }
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
            // Continue listening
            return;
        }
        statusText.textContent = `Error: ${event.error}`;
    };

    recognition.onend = () => {
        if (isRecording) {
            // Restart if still recording
            try {
                recognition.start();
            } catch (e) {
                console.error('Failed to restart recognition:', e);
            }
        } else {
            statusText.textContent = 'Ready to record';
            statusText.classList.remove('recording');
        }
    };

    return true;
}

// Detect language from text
async function detectLanguage(text) {
    try {
        // Use translation API to detect language
        const response = await fetch(`${TRANSLATION_API}?q=${encodeURIComponent(text)}&langpair=autodetect|en`);
        const data = await response.json();
        
        if (data.responseData && data.responseData.match) {
            // Extract detected language from match score
            const detectedLang = data.matches && data.matches[0] ? data.matches[0].source : 'en';
            return detectedLang;
        }
        
        // Fallback: simple detection based on character sets
        if (/[\u4e00-\u9fa5]/.test(text)) return 'zh';
        if (/[а-яА-ЯёЁ]/.test(text)) return 'ru';
        if (/[à-ÿÀ-Ÿ]/.test(text) && /\b(le|la|les|un|une|je|tu|il|elle|nous|vous|ils|elles)\b/i.test(text)) return 'fr';
        if (/[à-úÀ-Ú]/.test(text) && /\b(el|la|los|las|un|una|yo|tú|él|ella|nosotros|vosotros|ellos|ellas)\b/i.test(text)) return 'es';
        
        return 'en'; // Default to English
    } catch (error) {
        console.error('Language detection error:', error);
        return 'en';
    }
}

// Translate text
async function translate(text, fromLang, toLang) {
    try {
        const response = await fetch(
            `${TRANSLATION_API}?q=${encodeURIComponent(text)}&langpair=${fromLang}|${toLang}`
        );
        const data = await response.json();
        
        if (data.responseData && data.responseData.translatedText) {
            return data.responseData.translatedText;
        }
        
        return text; // Return original if translation fails
    } catch (error) {
        console.error('Translation error:', error);
        return text;
    }
}

// Get language name from code
function getLanguageName(code) {
    const languages = {
        'en': 'English',
        'zh': 'Mandarin (中文)',
        'fr': 'French (Français)',
        'es': 'Spanish (Español)',
        'de': 'German (Deutsch)',
        'it': 'Italian (Italiano)',
        'pt': 'Portuguese (Português)',
        'ru': 'Russian (Русский)',
        'ja': 'Japanese (日本語)',
        'ko': 'Korean (한국어)',
        'ar': 'Arabic (العربية)'
    };
    return languages[code] || code.toUpperCase();
}

// Add entry to transcript
function addTranscriptEntry(original, english, mandarin, detectedLang) {
    const timestamp = new Date().toLocaleTimeString();
    
    const entry = {
        timestamp,
        original,
        english,
        mandarin,
        detectedLang
    };
    
    transcriptData.push(entry);
    displayTranscript();
    
    // Auto-scroll to bottom
    const transcriptContainer = document.querySelector('.transcript-container');
    transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
}

// Display transcript
function displayTranscript() {
    if (transcriptData.length === 0) {
        transcript.innerHTML = `
            <div class="empty-state">
                <div style="font-size: 3rem; margin-bottom: 10px;">🎤</div>
                <p>No transcripts yet. Click "Start Recording" to begin.</p>
            </div>
        `;
        return;
    }
    
    transcript.innerHTML = transcriptData.map(entry => `
        <div class="transcript-entry">
            <div class="timestamp">${entry.timestamp} - ${getLanguageName(entry.detectedLang)}</div>
            <div class="original">
                <span class="label">Original:</span>
                <div class="text">${escapeHtml(entry.original)}</div>
            </div>
            <div class="english">
                <span class="label">English:</span>
                <div class="text">${escapeHtml(entry.english)}</div>
            </div>
            <div class="mandarin">
                <span class="label">Mandarin (中文):</span>
                <div class="text">${escapeHtml(entry.mandarin)}</div>
            </div>
        </div>
    `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export to text file
function exportToFile(content, filename) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Export as English
function exportAsEnglish() {
    if (transcriptData.length === 0) {
        alert('No transcript to export. Please record something first.');
        return;
    }
    
    let content = 'RosettaAI Voice Translator - English Transcript\n';
    content += '='.repeat(50) + '\n\n';
    
    transcriptData.forEach((entry, index) => {
        content += `[${entry.timestamp}]\n`;
        content += `${entry.english}\n\n`;
    });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    exportToFile(content, `transcript_english_${timestamp}.txt`);
}

// Export as Mandarin
function exportAsMandarin() {
    if (transcriptData.length === 0) {
        alert('No transcript to export. Please record something first.');
        return;
    }
    
    let content = 'RosettaAI 语音翻译 - 中文记录\n';
    content += '='.repeat(50) + '\n\n';
    
    transcriptData.forEach((entry, index) => {
        content += `[${entry.timestamp}]\n`;
        content += `${entry.mandarin}\n\n`;
    });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    exportToFile(content, `transcript_mandarin_${timestamp}.txt`);
}

// Clear transcript
function clearTranscript() {
    if (transcriptData.length === 0) return;
    
    if (confirm('Are you sure you want to clear the entire transcript?')) {
        transcriptData = [];
        displayTranscript();
        languageDetected.textContent = '';
    }
}

// Event listeners
startBtn.addEventListener('click', () => {
    if (!recognition) {
        if (!initSpeechRecognition()) return;
    }
    
    try {
        recognition.start();
    } catch (e) {
        console.error('Failed to start recognition:', e);
    }
});

stopBtn.addEventListener('click', () => {
    isRecording = false;
    if (recognition) {
        recognition.stop();
    }
    statusText.textContent = 'Recording stopped';
    statusText.classList.remove('recording');
    startBtn.disabled = false;
    stopBtn.disabled = true;
});

clearBtn.addEventListener('click', clearTranscript);
exportEnglish.addEventListener('click', exportAsEnglish);
exportMandarin.addEventListener('click', exportAsMandarin);

// Initialize
displayTranscript();

// Initialize speech recognition on load
if (initSpeechRecognition()) {
    console.log('Speech recognition initialized successfully');
} else {
    console.error('Failed to initialize speech recognition');
}

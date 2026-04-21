document.addEventListener('DOMContentLoaded', () => {
    // 1. Inject HTML
    const chatbotHTML = `
        <div class="chatbot-container">
            <div class="chatbot-window" id="chatbotWindow">
                <div class="chatbot-header">
                    <div>
                        <h3>Crop AI Assistant</h3>
                        <div class="header-status"><div class="status-dot"></div> Online · Gemini AI</div>
                    </div>
                    <button class="chatbot-close" id="chatbotClose">×</button>
                </div>
                <div class="chatbot-messages" id="chatbotMessages">
                    <div class="message bot">Hello! I'm your Crop AI Assistant. How can I help you today? You can type or speak to me in English, Hindi, or Punjabi.</div>
                    <div class="typing-indicator" id="typingIndicator">
                        <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
                    </div>
                </div>
                <div class="chatbot-input-area">
                    <div class="language-selector">
                        <span>Language:</span>
                        <select id="chatLanguage">
                            <option value="en-US">English</option>
                            <option value="hi-IN">Hindi (हिन्दी)</option>
                            <option value="pa-IN">Punjabi (ਪੰਜਾਬੀ)</option>
                        </select>
                    </div>
                    <div class="input-controls">
                        <button class="mic-btn" id="micBtn" title="Speech Control">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                        </button>
                        <input type="text" class="chatbot-input" id="chatbotInput" placeholder="Type your message...">
                        <button class="send-btn" id="sendBtn">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                        </button>
                    </div>
                </div>
            </div>
            <div class="chatbot-btn" id="chatbotBtn">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="white"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
            </div>
        </div>
    `;

    // Append to body if not already there
    if (!document.querySelector('.chatbot-container')) {
        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    }

    // 2. DOM Elements
    const chatBtn = document.getElementById('chatbotBtn');
    const chatWindow = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const messagesContainer = document.getElementById('chatbotMessages');
    const inputField = document.getElementById('chatbotInput');
    const sendBtn = document.getElementById('sendBtn');
    const micBtn = document.getElementById('micBtn');
    const typingIndicator = document.getElementById('typingIndicator');
    const languageSelect = document.getElementById('chatLanguage');

    // 3. UI Toggles
    chatBtn.addEventListener('click', () => {
        chatWindow.classList.toggle('active');
        if (chatWindow.classList.contains('active')) {
            inputField.focus();
        }
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.remove('active');
        stopSynthesis();
    });

    // 4. Message Handling
    function formatMarkdown(text) {
        // More robust markdown-ish formatter
        let formatted = text
            .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/^### (.*$)/gm, '<h3 class="chat-h3">$1</h3>')
            .replace(/^## (.*$)/gm, '<h2 class="chat-h2">$1</h2>')
            .replace(/^# (.*$)/gm, '<h1 class="chat-h1">$1</h1>')
            .replace(/^\* (.*$)/gm, '<li>$1</li>')
            .replace(/^- (.*$)/gm, '<li>$1</li>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');

        // Wrap lists
        if (formatted.includes('<li>')) {
            formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
        }

        return `<p>${formatted}</p>`;
    }

    function addMessage(text, sender) {
        const msgWrapper = document.createElement('div');
        msgWrapper.classList.add('message-wrapper', sender);

        if (sender === 'bot') {
            const avatar = document.createElement('div');
            avatar.classList.add('bot-avatar');
            avatar.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="white"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';
            msgWrapper.appendChild(avatar);
        }

        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);

        if (sender === 'bot') {
            msgDiv.innerHTML = formatMarkdown(text);

            // Add copy button for aesthetic/utility
            const copyBtn = document.createElement('button');
            copyBtn.classList.add('copy-msg-btn');
            copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>';
            copyBtn.onclick = () => {
                navigator.clipboard.writeText(text);
                copyBtn.style.color = 'var(--accent-primary)';
                setTimeout(() => copyBtn.style.color = '', 2000);
            };
            msgDiv.appendChild(copyBtn);
        } else {
            msgDiv.textContent = text;
        }

        msgWrapper.appendChild(msgDiv);

        // Insert before typing indicator
        messagesContainer.insertBefore(msgWrapper, typingIndicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async function sendMessage() {
        const text = inputField.value.trim();
        if (!text) return;

        // Add user message
        addMessage(text, 'user');
        inputField.value = '';

        // Show typing
        typingIndicator.classList.add('active');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    language: languageSelect.value
                })
            });

            const data = await response.json();
            typingIndicator.classList.remove('active');

            if (response.ok && data.response) {
                addMessage(data.response, 'bot');
                // Auto-speak the response
                speakResponse(data.response);
            } else {
                addMessage("Sorry, I encountered an error. Please try again.", 'bot');
                console.error("Chat Error:", data.error);
            }
        } catch (error) {
            typingIndicator.classList.remove('active');
            addMessage("Unable to connect to the server.", 'bot');
            console.error("Network Error:", error);
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // 5. Speech Recognition (STT) Setup
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;
    let recognitionActive = false; // tracks actual API state (started and not yet ended)

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true; // show interim results for better UX

        recognition.onstart = () => {
            recognitionActive = true;
            isListening = true;
            micBtn.classList.add('listening');
            inputField.placeholder = "🎙️ Listening...";
            stopSynthesis(); // Stop talking if user interrupts
            console.log("Speech recognition started, lang:", recognition.lang);
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            // Show interim results in real-time
            if (interimTranscript) {
                inputField.value = interimTranscript;
            }
            
            // Send on final result
            if (finalTranscript) {
                inputField.value = finalTranscript;
                sendMessage();
            }
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
            let errorMsg = "Speech recognition error.";

            if (event.error === 'not-allowed') {
                errorMsg = "Microphone access denied. Please check browser permissions.";
                alert(errorMsg);
            } else if (event.error === 'network') {
                errorMsg = "Network error during speech recognition.";
            } else if (event.error === 'no-speech') {
                errorMsg = "No speech detected. Please try again.";
            } else if (event.error === 'aborted') {
                // User or system aborted — just reset silently
                resetMicState();
                return;
            } else if (event.error === 'audio-capture') {
                errorMsg = "No microphone found. Please connect a microphone.";
                alert(errorMsg);
            } else if (event.error === 'service-not-allowed') {
                errorMsg = "Speech service not allowed. Try using Chrome.";
                alert(errorMsg);
            }

            inputField.placeholder = errorMsg;
            setTimeout(() => resetMicState(), 3000);
        };

        recognition.onend = () => {
            recognitionActive = false;
            resetMicState();
            console.log("Speech recognition ended");
        };
    } else {
        micBtn.style.display = 'none';
        console.warn("Speech Recognition API not supported in this browser.");
    }

    function resetMicState() {
        isListening = false;
        micBtn.classList.remove('listening');
        inputField.placeholder = "Type your message...";
    }

    // Toggle Listening
    micBtn.addEventListener('click', () => {
        if (!recognition) {
            alert("Speech recognition is not supported in this browser. Please use Chrome.");
            return;
        }

        if (isListening) {
            recognition.stop();
        } else {
            // If a previous session is still winding down, abort it first
            if (recognitionActive) {
                recognition.abort();
                // Wait a tick for onend to fire, then restart
                setTimeout(() => {
                    startRecognition();
                }, 100);
                return;
            }
            
            startRecognition();
        }
    });

    function startRecognition() {
        // Check if site is accessed over localhost or https
        if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            alert("Speech recognition requires HTTPS or localhost. You're on: " + window.location.hostname);
            return;
        }

        try {
            recognition.lang = languageSelect.value;
            recognition.start();
        } catch (err) {
            console.error("Failed to start recognition:", err);
            // Don't call stop() here — start() failed so there's nothing to stop
            resetMicState();
            
            if (err.name === 'InvalidStateError') {
                // Recognition is likely already running — try aborting and restarting
                recognition.abort();
                setTimeout(() => {
                    try {
                        recognition.lang = languageSelect.value;
                        recognition.start();
                    } catch (retryErr) {
                        console.error("Retry also failed:", retryErr);
                        alert("Could not start speech recognition. Please refresh the page.");
                    }
                }, 200);
            }
        }
    }

    // 6. Speech Synthesis (TTS) Setup
    const synth = window.speechSynthesis;
    let voices = [];

    // Load voices
    function populateVoiceList() {
        voices = synth.getVoices();
    }

    populateVoiceList();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = populateVoiceList;
    }

    function stopSynthesis() {
        if (synth.speaking) {
            synth.cancel();
        }
    }

    function speakResponse(text) {
        stopSynthesis();

        if (text === '') return;

        // Clean up markdown formatting (like **, *, #) so it sounds natural
        let speakableText = text
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/#/g, '')
            .replace(/`/g, '')
            .replace(/\n+/g, '. '); // Replace newlines with short pauses

        const utterThis = new SpeechSynthesisUtterance(speakableText);

        // Try to find a voice that matches the selected language
        const targetLang = languageSelect.value;
        const langPrefix = targetLang.split('-')[0]; // e.g., 'hi' from 'hi-IN'

        let selectedVoice = null;

        if (langPrefix === 'en') {
            // Favor male English voices
            const maleKeywords = ['male', 'david', 'james', 'guy', 'mark', 'andrew'];
            selectedVoice = voices.find(v =>
                v.lang.startsWith('en') &&
                maleKeywords.some(key => v.name.toLowerCase().includes(key))
            );
        }

        if (!selectedVoice) {
            selectedVoice = voices.find(v => v.lang === targetLang) ||
                voices.find(v => v.lang.startsWith(langPrefix)) ||
                voices.find(v => v.default);
        }

        if (selectedVoice) {
            utterThis.voice = selectedVoice;
        }

        utterThis.lang = targetLang;

        // Lower pitch for male effect if English
        if (langPrefix === 'en') {
            utterThis.pitch = 0.85;
        } else {
            utterThis.pitch = 1;
        }

        utterThis.rate = 1;

        synth.speak(utterThis);
    }
});

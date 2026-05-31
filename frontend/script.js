// --- APPLICATION STATE ---
let userProfile = null;
let chatHistory = [];
let toastTimeout = null;

// --- SCROLL REVEAL ENGINE ---
document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    revealElements.forEach(el => revealObserver.observe(el));
});

// --- TONE CHOICE SELECTOR ---
function selectTone(element, toneValue) {
    const parent = element.parentElement;
    parent.querySelectorAll('.tone-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
    const radio = element.querySelector('.tone-radio');
    if (radio) {
        radio.checked = true;
    }
}

// --- TOAST SYSTEM ---
function triggerToast(message) {
    const toast = document.getElementById('toastNotification');
    const toastLabel = document.getElementById('toastMessage');
    
    toastLabel.innerText = message || "Your FutureMe moment is ready to share.";
    
    // Clear existing timer if clicked multiple times
    if (toastTimeout) {
        clearTimeout(toastTimeout);
    }
    
    toast.classList.add('show');
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// --- FORM SUBMISSION PIPELINE ---
async function handleFormSubmit(event) {
    event.preventDefault();

    const name = document.getElementById('username').value.trim();
    const age = document.getElementById('userage').value.trim();
    const goal = document.getElementById('usergoal').value.trim();
    const struggle = document.getElementById('userstruggle').value.trim();
    const timeframe = document.getElementById('usertimeframe').value.trim();
    const toneElement = document.querySelector('input[name="tone"]:checked');
    const tone = toneElement ? toneElement.value : 'Motivational';

    const errorBox = document.getElementById('errorBox');
    const form = document.getElementById('futureForm');
    const loading = document.getElementById('loadingState');
    const result = document.getElementById('resultState');
    const submitBtn = document.getElementById('submitBtn');

    // Validation
    if (!name || !age || !goal || !struggle || !timeframe) {
        errorBox.innerText = "Please fill out all required parameters to assemble identity matrix.";
        errorBox.style.display = 'block';
        return;
    }
    errorBox.style.display = 'none';

    // Disable buttons and inputs to prevent duplicate submission
    submitBtn.disabled = true;

    // Visual Transition
    form.style.display = 'none';
    loading.style.display = 'flex';
    result.style.display = 'none';

    // API Payload
    const payload = {
        name,
        age,
        goal,
        struggle,
        oneYearVision: timeframe,
        tone
    };

    try {
        const response = await fetch('/api/generate-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Identity generation failed.');
        }

        // Save states
        userProfile = payload;
        chatHistory = []; // Reset history for new generation

        // Populate Result Card
        const output = data.data;
        document.getElementById('outputMessage').innerText = `“${output.message}”`;

        // Render Identity Tags
        const identityContainer = document.getElementById('outputIdentity');
        identityContainer.innerHTML = '';
        const rawIdentity = output.futureIdentity || '';
        const pills = rawIdentity.includes(',') ? rawIdentity.split(',') : [rawIdentity];
        pills.forEach(pill => {
            const trimmed = pill.trim();
            if (trimmed) {
                const span = document.createElement('span');
                span.className = 'identity-pill';
                span.innerText = trimmed;
                identityContainer.appendChild(span);
            }
        });

        // Render Next Moves
        const movesContainer = document.getElementById('outputMoves');
        movesContainer.innerHTML = '';
        const moves = output.nextMoves || [];
        moves.forEach(move => {
            const li = document.createElement('li');
            li.className = 'moves-item';
            li.innerText = move;
            movesContainer.appendChild(li);
        });

        // Habit, Warning & Mantra
        document.getElementById('outputHabit').innerText = output.habit || 'Focus on daily execution.';
        document.getElementById('outputWarning').innerText = output.warning || 'Beware of old habit loops.';
        document.getElementById('outputMantra').innerText = output.mantra || 'Create, don\'t consume.';
        
        // Tone Badge
        document.getElementById('resultToneBadge').innerText = `${tone} Tone`;

        // Unlock Chat Interface
        unlockChat(name, tone, output.message);

        // Show Output and Hide Loading
        loading.style.display = 'none';
        result.style.display = 'block';
        
        triggerToast("Identity matrix configured. Future voice active.");

    } catch (err) {
        console.error(err);
        errorBox.innerText = err.message || "FutureMe could not respond right now. Try again.";
        errorBox.style.display = 'block';
        
        // Restore Form State
        loading.style.display = 'none';
        form.style.display = 'block';
    } finally {
        submitBtn.disabled = false;
    }
}

// --- CHAT INTERACTIVE UTILITIES ---
function unlockChat(name, tone, initialMsg) {
    const lockOverlay = document.getElementById('chatLockOverlay');
    const label = document.getElementById('chatIdentityLabel');
    
    // Unlock UI
    lockOverlay.classList.add('unlocked');
    label.innerText = `Conversing with Future ${name} (${tone})`;
    
    // Load Initial Message
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.innerHTML = '';
    
    appendChatBubble('futureme', `Hey ${name}, I am looking back at you from 1 year out. ${initialMsg}`);
}

function appendChatBubble(role, message) {
    const container = document.getElementById('chatMessages');
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble chat-bubble-${role === 'user' ? 'user' : 'future'}`;
    bubble.innerText = message;
    
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

function showTypingIndicator() {
    const container = document.getElementById('chatMessages');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-future';
    bubble.id = 'typingBubble';
    
    bubble.innerHTML = `
        <div class="typing-indicator">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        </div>
    `;
    
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingBubble');
    if (indicator) {
        indicator.remove();
    }
}

async function handleChatSubmit(event) {
    event.preventDefault();
    if (!userProfile) return;

    const input = document.getElementById('chatInput');
    const question = input.value.trim();
    const sendBtn = document.getElementById('chatSendBtn');

    if (!question) return;

    // Display user message
    appendChatBubble('user', question);
    input.value = '';

    // Disable input/button
    input.disabled = true;
    sendBtn.disabled = true;

    // Display loading state
    showTypingIndicator();

    try {
        const response = await fetch('/api/chat-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userProfile: userProfile,
                chatHistory: chatHistory,
                question: question
            })
        });

        const data = await response.json();
        removeTypingIndicator();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Failed to fetch future response.');
        }

        // Render AI Reply
        const reply = data.reply;
        appendChatBubble('futureme', reply);

        // Update local chat history state
        chatHistory.push({ role: 'user', message: question });
        chatHistory.push({ role: 'futureme', message: reply });

    } catch (err) {
        console.error(err);
        removeTypingIndicator();
        appendChatBubble('futureme', "FutureMe is encountering a quantum loop. Try asking again in a moment.");
    } finally {
        input.disabled = false;
        sendBtn.disabled = false;
        input.focus();
    }
}

function clearChatLogs() {
    if (!userProfile) return;
    const initialMsg = document.getElementById('outputMessage').innerText.replace(/[“”]/g, '');
    chatHistory = [];
    unlockChat(userProfile.name, userProfile.tone, initialMsg);
    triggerToast("Conversation logs reset.");
}

// --- UTILITIES FOR ACTIONS ---
function copyResultToClipboard() {
    if (!userProfile) return;
    
    const message = document.getElementById('outputMessage').innerText;
    const identity = Array.from(document.querySelectorAll('.identity-pill')).map(el => el.innerText).join(', ');
    const moves = Array.from(document.querySelectorAll('.moves-item')).map((el, i) => `${i+1}. ${el.innerText}`).join('\n');
    const habit = document.getElementById('outputHabit').innerText;
    const warning = document.getElementById('outputWarning').innerText;
    const mantra = document.getElementById('outputMantra').innerText;

    const formattedText = `--- FUTUREME — Message from Future Self ---
Tone: ${userProfile.tone}
Timeframe: 1 Year Out

MESSAGE:
${message}

FUTURE IDENTITY:
${identity}

NEXT MOVES:
${moves}

HABIT TO START TODAY:
${habit}

FUTURE SELF WARNING:
${warning}

DAILY MANTRA:
${mantra}

----------------------------------------
Generated via FutureMe by Nitish's Founder Labs
`;

    navigator.clipboard.writeText(formattedText)
        .then(() => {
            triggerToast("Copied FutureMe moment to clipboard!");
        })
        .catch(err => {
            console.error('Failed to copy text: ', err);
            triggerToast("Failed to copy. Please select the text manually.");
        });
}

function resetForm() {
    userProfile = null;
    chatHistory = [];
    
    // Toggle displays
    document.getElementById('resultState').style.display = 'none';
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('futureForm').style.display = 'block';
    
    // Relock Chat
    document.getElementById('chatLockOverlay').classList.remove('unlocked');
    document.getElementById('chatIdentityLabel').innerText = "Future Channel Off-line";
    document.getElementById('chatMessages').innerHTML = '';
    
    // Clear inputs
    document.getElementById('username').value = '';
    document.getElementById('userage').value = '';
    document.getElementById('usergoal').value = '';
    document.getElementById('userstruggle').value = '';
    document.getElementById('usertimeframe').value = '';
    
    // Reset selected tone option to default
    const options = document.querySelectorAll('.tone-option');
    options.forEach(opt => opt.classList.remove('selected'));
    if (options.length > 0) {
        options[0].classList.add('selected');
        const radio = options[0].querySelector('.tone-radio');
        if (radio) radio.checked = true;
    }
}

function scrollAndStartChat() {
    const chatSection = document.getElementById('chat');
    chatSection.scrollIntoView({ behavior: 'smooth' });
}

function shareFutureMe() {
    copyResultToClipboard();
    triggerToast("Your FutureMe moment is copied and ready to share.");
}

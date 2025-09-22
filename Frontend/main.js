// 📌 Sab elements ko select kar rahe hain jo HTML me use hue hain
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const voiceBtn = document.getElementById("voice-btn");
const chatContainer = document.getElementById("chat-container");
const typingIndicator = document.getElementById("typing-indicator");

// 📨 Function: Message add karne ke liye (User ya Bot)
function addMessage(text, sender) {
    const msg = document.createElement("div");
    msg.classList.add("chat-message", sender);
    msg.textContent = text;
    msg.innerHTML = text
        .replace(/```([\s\S]*?)```/g, '<pre>$1</pre>')
        .replace(/\n/g, "<br>");
    msg.style.opacity = 0;
    chatContainer.appendChild(msg);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    setTimeout(() => (msg.style.opacity = 1), 100);
}

// 🤖 Gemini API se response lene wali async function
async function generateAIResponse(message) {

    try {
        const response = await fetch("http://127.0.0.1:5000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ message }),
        });

        if (!response.ok) {
            return "❌ Server Error: " + response.statusText;
        }

        const data = await response.json();
        return data.reply || "⚠️ Gemini gave an empty reply.";
    }
    catch (error) {
        console.error(error);
        return "⚠️ Sorry, something went wrong. Please try again.";
    }

}

// 💬 Typing animation on karna
function showTypingIndicator() {
    typingIndicator.style.display = "flex";
}

// ✋ Typing animation band karna
function hideTypingIndicator() {
    typingIndicator.style.display = "none";
}

// 🎯 Main function: Jab user message bhejta hai
function sendMessage() {
    const text = userInput.value.trim();
    if (text === "") return;

    addMessage(text, "user");
    userInput.value = "";
    userInput.style.height = "40px";
    userInput.style.overflowY = "hidden";
    adjustInputHeight(userInput);

    showTypingIndicator();

    setTimeout(async () => {
        const response = await generateAIResponse(text);
        hideTypingIndicator();
        addMessage(response, "bot");
    }, 800);
}

// 📐 Textarea ka height auto adjust karna
function adjustInputHeight(textarea) {
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
}

// ✨ Typing ke waqt auto height adjust ho
userInput.addEventListener("input", function () {
    adjustInputHeight(userInput);
    userInput.style.overflowY = "hidden";
});

// ✅ Event: Jab send button dabaya jaye
sendBtn.addEventListener("click", sendMessage);

// ✅ Event: Jab "Enter" dabaya jaye (Shift+Enter for new line)
userInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// 🎤 ✅ Voice Input Code: Speech to Text from Microphone
let recognition;

if ("webkitSpeechRecognition" in window) {
    recognition = new webkitSpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = function (event) {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
        adjustInputHeight(userInput);
        // sendMessage(); // Enable this for auto-send
    };

    recognition.onerror = function (event) {
        alert("🎤 Voice Error: " + event.error);
    };

    voiceBtn.addEventListener("click", () => {
        recognition.start();
    });
} else {
    voiceBtn.addEventListener("click", () => {
        alert("⚠️ Voice input not supported in this browser.");
    });
}



// optional css
const timeSpan = document.createElement("span");
timeSpan.classList.add("time");
timeSpan.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' });
msg.appendChild(timeSpan);



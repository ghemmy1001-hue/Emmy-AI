let currentMode = "online";
let conversations = JSON.parse(localStorage.getItem("emmy_chats") || "[]");
let currentChatId = null;


const messages = document.getElementById("messages");
const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const welcomeScreen = document.getElementById("welcomeScreen");


// CREATE NEW CHAT
function newChat() {
currentChatId = null;
messages.innerHTML = "";
welcomeScreen.style.display = "block";
userInput.value = "";
renderHistory();
closeSidebar();
}


// GENERATE CHAT ID
function generateId() {
return Date.now().toString();
}


// SEND MESSAGE
async function sendMessage() {
    console.log("EMMY SEND BUTTON CLICKED");
    
    const text = userInput.value.trim();

    if (!text) return;

    welcomeScreen.style.display = "none";

    if (!currentChatId) {
        currentChatId = generateId();

        conversations.unshift({
            id: currentChatId,
            title: text.slice(0, 35),
            messages: [],
            date: new Date().toISOString()
        });
    }

    const chat = conversations.find(
        c => c.id === currentChatId
    );

    if (!chat) return;

    chat.messages.push({
        role: "user",
        text: text
    });

    addMessage("user", text);

    userInput.value = "";
    userInput.style.height = "auto";

    saveChats();
    renderHistory();

    const typing = document.createElement("div");
    typing.className = "message assistant";
    typing.id = "emmyTyping";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "E";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = "EMMY AI is thinking...";

    typing.append(avatar, content);
    messages.appendChild(typing);

    chatArea.scrollTop = chatArea.scrollHeight;

    try {
        const reply = await requestAI(chat);

        typing.remove();

        chat.messages.push({
            role: "assistant",
            text: reply
        });

        addMessage("assistant", reply);

        saveChats();

    } catch (error) {
        typing.remove();

        addMessage(
            "assistant",
            "Sorry, I couldn't connect to the AI engine. Please try again."
        );

        console.error(error);
    }
}

if (!text) return;

welcomeScreen.style.display = "none";

if (!currentChatId) {
    currentChatId = generateId();

    conversations.unshift({
        id: currentChatId,
        title: text.slice(0, 35),
        messages: [],
        date: new Date().toISOString()
    });
}

const chat = conversations.find(c => c.id === currentChatId);

if (!chat) return;

chat.messages.push({
    role: "user",
    text: text
});

addMessage("user", text);

userInput.value = "";
userInput.style.height = "auto";

saveChats();
renderHistory();

showConnectionNotice();



}


// DISPLAY MESSAGES
function addMessage(role, text) {
const message = document.createElement("div");


message.className = `message ${role}`;

const avatar = document.createElement("div");
avatar.className = "avatar";
avatar.textContent = role === "user" ? "YOU" : "E";

const content = document.createElement("div");
content.className = "message-content";
content.textContent = text;

message.appendChild(avatar);
message.appendChild(content);

messages.appendChild(message);

chatArea.scrollTop = chatArea.scrollHeight;



}


// CONNECTION NOTICE
function showConnectionNotice() {
const notice = document.createElement("div");


notice.className = "message assistant";

const avatar = document.createElement("div");
avatar.className = "avatar";
avatar.textContent = "E";

const content = document.createElement("div");
content.className = "message-content";

content.textContent =
    "Your message has been saved. EMMY AI's " +
    (currentMode === "offline" ? "local AI engine" :
    "cloud AI connection") +
    " is not connected yet. We'll configure the real AI engine in the next development phase.";

notice.appendChild(avatar);
notice.appendChild(content);

messages.appendChild(notice);

chatArea.scrollTop = chatArea.scrollHeight;



}


// SAVE CONVERSATIONS
function saveChats() {
localStorage.setItem(
"emmy_chats",
JSON.stringify(conversations)
);
}


// DISPLAY CHAT HISTORY
function renderHistory() {
const history = document.getElementById("chatHistory");


history.innerHTML = "";

if (conversations.length === 0) {
    history.innerHTML =
        '<p class="empty-history">No conversations yet</p>';
    return;
}

conversations.forEach(chat => {
    const button = document.createElement("button");

    button.textContent = "💬 " + chat.title;
    button.style.cssText = `
        display:block;
        width:100%;
        padding:12px;
        margin-bottom:6px;
        text-align:left;
        border-radius:9px;
        background:${chat.id === currentChatId ? "#29213e" : "transparent"};
        color:#c4bfd5;
        font-size:12px;
        overflow:hidden;
        white-space:nowrap;
        text-overflow:ellipsis;
    `;

    button.onclick = () => loadChat(chat.id);

    history.appendChild(button);
});



}


// LOAD PREVIOUS CHAT
function loadChat(id) {
const chat = conversations.find(c => c.id === id);


if (!chat) return;

currentChatId = id;

messages.innerHTML = "";
welcomeScreen.style.display = "none";

chat.messages.forEach(msg => {
    addMessage(msg.role, msg.text);
});

renderHistory();
closeSidebar();



}


// CHAT INPUT
function handleEnter(event) {
if (event.key === "Enter" && !event.shiftKey) {
event.preventDefault();
sendMessage();
}
}


userInput.addEventListener("input", function() {
this.style.height = "auto";
this.style.height = Math.min(this.scrollHeight, 120) + "px";
});


// SUGGESTIONS
function useSuggestion(text) {
userInput.value = text;
sendMessage();
}


// SWITCH MODES
function setMode(mode) {
currentMode = mode;


document.querySelectorAll(".mode").forEach(btn => {
    btn.classList.remove("active");
});

if (mode === "online") {
    document.getElementById("onlineMode").classList.add("active");
}

if (mode === "offline") {
    document.getElementById("offlineMode").classList.add("active");
}

if (mode === "coding") {
    document.getElementById("codingMode").classList.add("active");
}

const status = document.getElementById("connectionStatus");

status.textContent =
    mode === "online" ? "● Online mode selected" :
    mode === "offline" ? "● Offline mode selected" :
    "● Coding mode selected";

status.style.color = "#42d9a1";



}


// SIDEBAR
function toggleSidebar() {
document.getElementById("sidebar").classList.toggle("open");
}


function closeSidebar() {
document.getElementById("sidebar").classList.remove("open");
}


// SETTINGS
function openSettings() {
document.getElementById("settingsModal").classList.add("show");
closeSidebar();
}


function closeSettings() {
document.getElementById("settingsModal").classList.remove("show");
}


function saveSettings() {
const personality =
document.getElementById("personality").value;


const model =
    document.getElementById("modelSelect").value;

localStorage.setItem("emmy_personality", personality);
localStorage.setItem("emmy_model", model);

closeSettings();

alert("Settings saved successfully!");



}


// LOAD SETTINGS
function loadSettings() {
document.getElementById("personality").value =
localStorage.getItem("emmy_personality") || "friendly";


document.getElementById("modelSelect").value =
    localStorage.getItem("emmy_model") || "auto";



}


// APPEARANCE
function toggleTheme() {
document.body.classList.toggle("light-theme");


localStorage.setItem(
    "emmy_theme",
    document.body.classList.contains("light-theme")
        ? "light"
        : "dark"
);



}


// RESTORE APPEARANCE
function loadTheme() {
if (localStorage.getItem("emmy_theme") === "light") {
document.body.classList.add("light-theme");
}
}


// INITIALIZE APPLICATION
function initializeApp() {
renderHistory();
loadSettings();
loadTheme();
}


initializeApp();

// REGISTER SERVICE WORKER
if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            await navigator.serviceWorker.register("./sw.js");
            console.log("EMMY AI offline support activated!");
        } catch (error) {
            console.error("Service Worker error:", error);
        }
    });
}
// EMMY AI PERSONAL MEMORY

function getMemories() {
    return JSON.parse(
        localStorage.getItem("emmy_memories") || "[]"
    );
}

// ADD MEMORY
function addMemory() {
    const input = document.getElementById("memoryInput");

    const value = input.value.trim();

    if (!value) return;

    const memories = getMemories();

    if (memories.some(m => m.text.toLowerCase() === value.toLowerCase())) {
        alert("This memory already exists.");
        return;
    }

    memories.push({
        id: Date.now().toString(),
        text: value
    });

    localStorage.setItem(
        "emmy_memories",
        JSON.stringify(memories)
    );

    input.value = "";

    renderMemories();

    alert("Memory saved successfully!");
}

// DISPLAY MEMORIES
function renderMemories() {
    const container = document.getElementById("memoryList");

    if (!container) return;

    const memories = getMemories();

    container.innerHTML = "";

    if (memories.length === 0) {
        container.textContent = "No saved memories yet.";
        return;
    }

    memories.forEach(memory => {
        const item = document.createElement("div");

        item.className = "memory-item";

        const text = document.createElement("span");
        text.textContent = memory.text;

        const button = document.createElement("button");
        button.textContent = "×";
        button.setAttribute("aria-label", "Delete memory");

        button.onclick = () => deleteMemory(memory.id);

        item.appendChild(text);
        item.appendChild(button);

        container.appendChild(item);
    });
}

// DELETE ONE MEMORY
function deleteMemory(id) {
    const updated = getMemories().filter(m => m.id !== id);

    localStorage.setItem(
        "emmy_memories",
        JSON.stringify(updated)
    );

    renderMemories();
}

// CLEAR ALL MEMORIES
function clearMemory() {
    if (!confirm("Delete all saved memories?")) return;

    localStorage.removeItem("emmy_memories");

    renderMemories();
}

// LOAD MEMORY SETTINGS
const originalOpenSettings = openSettings;

openSettings = function() {
    originalOpenSettings();
    renderMemories();
};
// EMMY AI - OPENROUTER CONNECTION

const EMMY_API =
"https://emmy-ai-backend.ghemmy1001.workers.dev/";

async function requestAI(chat) {

    const memories = getMemories().map(
        memory => memory.text
    );

    const history = chat.messages
        .slice(-30)
        .map(message => ({
            role: message.role,
            content: message.text
        }));

    const response = await fetch(EMMY_API, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            messages: history,
            memory: memories,
            mode: currentMode
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "AI connection failed"
        );
    }

    return data.reply;
                     }


document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. GET HTML ELEMENTS
    // ==========================================

    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const menuBtn = document.getElementById("menuBtn");
    const closeSidebar = document.getElementById("closeSidebar");

    const newChatBtn = document.getElementById("newChatBtn");
    const themeBtn = document.getElementById("themeBtn");
    const upgradeBtn = document.getElementById("upgradeBtn");

    const welcomeSection = document.getElementById("welcomeSection");
    const messagesContainer = document.getElementById("messagesContainer");

    const messageInput = document.getElementById("messageInput");
    const sendBtn = document.getElementById("sendBtn");

    const attachBtn = document.getElementById("attachBtn");
    const modelBtn = document.getElementById("modelBtn");
    const voiceBtn = document.getElementById("voiceBtn");


    // ==========================================
    // 2. SIDEBAR FUNCTIONS
    // ==========================================

    function openSidebar() {
        sidebar?.classList.add("open");
        backdrop?.classList.add("show");
        menuBtn?.setAttribute("aria-expanded", "true");
    }

    function hideSidebar() {
        sidebar?.classList.remove("open");
        backdrop?.classList.remove("show");
        menuBtn?.setAttribute("aria-expanded", "false");
    }

    menuBtn?.addEventListener("click", () => {
        if (sidebar?.classList.contains("open")) {
            hideSidebar();
        } else {
            openSidebar();
        }
    });

    closeSidebar?.addEventListener("click", hideSidebar);
    backdrop?.addEventListener("click", hideSidebar);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            hideSidebar();
        }
    });

    // Automatically open sidebar on page load
    openSidebar();


    // ==========================================
    // 3. ADD MESSAGE TO CHAT
    // ==========================================

    function addMessage(text, sender) {

        if (!messagesContainer) return null;

        const messageWrapper = document.createElement("div");
        messageWrapper.classList.add("message", sender);

        const messageContent = document.createElement("div");
        messageContent.classList.add("message-content");

        messageContent.textContent = text;

        messageWrapper.appendChild(messageContent);
        messagesContainer.appendChild(messageWrapper);

        messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

        return messageWrapper;
    }


    // ==========================================
    // 4. SEND MESSAGE TO BACKEND
    // ==========================================

    let isSending = false;
    let conversationId=crypto.randomUUID();

    async function sendMessage() {

        if (!messageInput || isSending) return;

        const message = messageInput.value.trim();

        if (!message) return;

        // Hide welcome screen
        if (welcomeSection) {
            welcomeSection.style.display = "none";
        }

        // Display user message
        addMessage(message, "user");

        // Clear input
        messageInput.value = "";
        messageInput.style.height = "auto";

        // Prevent multiple requests
        isSending = true;

        if (sendBtn) {
            sendBtn.disabled = true;
        }

        // Show loading message
        const loadingMessage = addMessage(
            "Thinking...",
            "assistant"
        );

        try {

            // Connect to Node.js backend
            const response = await 
            fetch("/api/chat",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        message: message,
                        conversationId:conversationId
                    })
                }
            );

            const data = await response.json();

            // Remove loading message
            loadingMessage?.remove();

            if (!response.ok) {
                throw new Error(
                    data.error || "Backend request failed"
                );
            }

            // Display backend response
            addMessage(
                data.reply || "No response received.",
                "assistant"
            );

        } catch (error) {

            console.error("Echo AI Error:", error);

            loadingMessage?.remove();

            addMessage(
                "Sorry! I couldn't connect to Echo AI's backend. Please check whether your server is running.",
                "assistant"
            );

        } finally {

            isSending = false;

            if (sendBtn) {
                sendBtn.disabled = false;
            }

            messageInput?.focus();
        }
    }


    // ==========================================
    // 5. SEND BUTTON
    // ==========================================

    sendBtn?.addEventListener("click", sendMessage);


    // ==========================================
    // 6. ENTER KEY TO SEND
    // ==========================================

    messageInput?.addEventListener("keydown", (event) => {

        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing
        ) {
            event.preventDefault();
            sendMessage();
        }

    });


    // ==========================================
    // 7. TEXTAREA AUTO RESIZE
    // ==========================================

    messageInput?.addEventListener("input", () => {

        messageInput.style.height = "auto";

        messageInput.style.height =
            Math.min(messageInput.scrollHeight, 180) + "px";

    });


    // ==========================================
    // 8. SUGGESTION CARDS
    // ==========================================

    document.querySelectorAll("[data-prompt]").forEach((card) => {

        card.addEventListener("click", () => {

            const prompt = card.getAttribute("data-prompt");

            if (messageInput && prompt) {

                messageInput.value = prompt;
                messageInput.focus();

                messageInput.dispatchEvent(
                    new Event("input")
                );

            }

        });

    });


    // ==========================================
    // 9. NEW CHAT
    // ==========================================

    newChatBtn?.addEventListener("click", () => {

        conversationId = crypto.randomUUID();

        if (messagesContainer) {
            messagesContainer.innerHTML = "";
        }

        if (welcomeSection) {
            welcomeSection.style.display = "";
        }

        if (messageInput) {
            messageInput.value = "";
            messageInput.style.height = "auto";
        }

        hideSidebar();

    });


    // ==========================================
    // 10. DARK / LIGHT THEME
    // ==========================================

    themeBtn?.addEventListener("click", () => {

        document.body.classList.toggle("light-theme");

        const isLight =
            document.body.classList.contains("light-theme");

        themeBtn.textContent = isLight ? "☀️" : "🌙";

    });


    // ==========================================
    // 11. FILE ATTACHMENT
    // ==========================================

    attachBtn?.addEventListener("click", () => {

        const fileInput = document.createElement("input");

        fileInput.type = "file";
        fileInput.multiple = true;

        fileInput.addEventListener("change", () => {

            if (fileInput.files.length > 0) {

                const fileNames = Array.from(fileInput.files)
                    .map(file => file.name)
                    .join(", ");

                alert("Selected files: " + fileNames);

            }

        });

        fileInput.click();

    });


    // ==========================================
    // 12. VOICE INPUT
    // ==========================================

    voiceBtn?.addEventListener("click", () => {

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {

            alert(
                "Voice recognition is not supported in this browser."
            );

            return;

        }

        const recognition = new SpeechRecognition();

        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (event) => {

            const transcript =
                event.results[0][0].transcript;

            if (messageInput) {

                messageInput.value = transcript;

                messageInput.dispatchEvent(
                    new Event("input")
                );

            }

        };

        recognition.onerror = () => {
            alert("Voice recognition failed. Please try again.");
        };

        recognition.start();

    });


    // ==========================================
    // 13. MODEL BUTTON
    // ==========================================

    modelBtn?.addEventListener("click", () => {

        alert("Model selection will be available soon!");

    });


    // ==========================================
    // 14. UPGRADE BUTTON
    // ==========================================

    upgradeBtn?.addEventListener("click", () => {

        alert("Echo AI upgrade feature coming soon!");

    });


    // ==========================================
    // 15. SIDEBAR NAVIGATION
    // ==========================================

    document.querySelectorAll(".nav-item").forEach((item) => {

        item.addEventListener("click", () => {

            const navName = item.textContent.trim();

            if (navName) {
                alert(navName + " section coming soon!");
            }

        });

    });


    // ==========================================
    // 16. INITIALIZATION
    // ==========================================

    console.log("Echo AI frontend initialized!");
    console.log("Backend URL: http://localhost:3000");

});

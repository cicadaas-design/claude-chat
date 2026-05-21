const messagesEl = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

const conversation = [];

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderMarkdown(text) {
  // code blocks
  text = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre><code>${escapeHtml(code.trimEnd())}</code></pre>`;
  });
  // inline code
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
  // bold
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // paragraphs
  return text
    .split(/\n\n+/)
    .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function addMessage(role, content) {
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.innerHTML = role === "user" ? escapeHtml(content) : renderMarkdown(content);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

function addTypingIndicator() {
  const div = document.createElement("div");
  div.className = "typing-indicator";
  div.textContent = "Claude 思考中…";
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

function hideWelcome() {
  const welcome = messagesEl.querySelector(".welcome");
  if (welcome) welcome.remove();
}

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  disableInput(true);
  hideWelcome();
  addMessage("user", text);
  conversation.push({ role: "user", content: text });
  userInput.value = "";
  userInput.style.height = "auto";

  const typing = addTypingIndicator();
  const assistantMsg = addMessage("assistant", "");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || `HTTP ${res.status}`);
    }

    typing.remove();
    let fullText = "";
    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      fullText += decoder.decode(value, { stream: true });
      assistantMsg.innerHTML = renderMarkdown(fullText);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    conversation.push({ role: "assistant", content: fullText });
  } catch (err) {
    typing.remove();
    assistantMsg.innerHTML = `<span style="color:#e94560">错误: ${escapeHtml(err.message)}</span>`;
  } finally {
    disableInput(false);
    userInput.focus();
  }
}

function disableInput(disabled) {
  userInput.disabled = disabled;
  sendBtn.disabled = disabled;
}

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  } else if (e.key === "Enter" && e.shiftKey) {
    // Let Shift+Enter insert newline naturally
    setTimeout(() => {
      userInput.style.height = "auto";
      userInput.style.height = Math.min(userInput.scrollHeight, 150) + "px";
    }, 0);
  }
});

userInput.addEventListener("input", () => {
  userInput.style.height = "auto";
  userInput.style.height = Math.min(userInput.scrollHeight, 150) + "px";
});

sendBtn.addEventListener("click", sendMessage);

clearBtn.addEventListener("click", () => {
  conversation.length = 0;
  messagesEl.innerHTML = `
    <div class="welcome">
      <div class="welcome-icon">✦</div>
      <h2>你好，我是 Claude</h2>
      <p>由 Anthropic API 驱动，随时为你提供帮助。</p>
    </div>`;
  userInput.focus();
});

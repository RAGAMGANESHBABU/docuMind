import { useState, useEffect, useRef } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./ChatWindow.css";

export default function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const fileRef = useRef();
  const endRef = useRef();

  // Load chat
  useEffect(() => {
    const saved = localStorage.getItem("chat");
    if (saved) setMessages(JSON.parse(saved));
  }, []);

  // Save + scroll
  useEffect(() => {
    localStorage.setItem("chat", JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 📂 Upload
  const handleUpload = async (file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      await axios.post("http://127.0.0.1:8000/upload", formData);

      const newDoc = {
        name: file.name,
        time: new Date().toLocaleString(),
      };

      const existing = JSON.parse(localStorage.getItem("docs") || "[]");
      localStorage.setItem("docs", JSON.stringify([newDoc, ...existing]));

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: `📄 **${file.name}** uploaded. You can now ask questions.`,
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "❌ Upload failed" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 💬 Send message
  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const text = input.trim();

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/query",
        { params: { q: text } }
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: res.data.answer || "No response",
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "⚠️ Backend error" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ⌨️ Enter to send
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.role === "bot" ? (
              <div className="markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {m.text}
                </ReactMarkdown>
              </div>
            ) : (
              m.text
            )}
          </div>
        ))}

        {loading && <div className="msg bot">Thinking...</div>}

        <div ref={endRef}></div>
      </div>

      <div className="input-box">
        <button
          className="upload-btn"
          onClick={() => fileRef.current.click()}
        >
          +
        </button>

        <input
          type="file"
          ref={fileRef}
          hidden
          onChange={(e) => handleUpload(e.target.files[0])}
        />

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about your document..."
        />

        <button onClick={sendMessage} disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}
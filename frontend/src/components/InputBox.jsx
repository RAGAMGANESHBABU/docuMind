import { useState } from "react";

export default function InputBox({ sendMessage }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text) return;
    sendMessage(text);
    setText("");
  };

  return (
    <div className="p-4 flex gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 p-2 bg-gray-800 rounded"
        placeholder="Ask something..."
      />
      <button
        onClick={handleSend}
        className="bg-indigo-600 px-4 rounded"
      >
        Send
      </button>
    </div>
  );
}
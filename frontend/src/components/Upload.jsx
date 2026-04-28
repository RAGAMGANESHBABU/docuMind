import { useState } from "react";
import axios from "axios";

export default function Upload() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files[0];

    // ❌ No file selected
    if (!file) return;

    // ✅ Optional: file type check
    if (!file.name.endsWith(".txt") && !file.name.endsWith(".pdf")) {
      setStatus("❌ Only TXT or PDF files allowed");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setStatus("Uploading...");

      await axios.post("http://127.0.0.1:8000/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // ✅ Save to localStorage (for sidebar)
      const newDoc = {
        name: file.name,
        time: new Date().toLocaleString(),
      };

      const existing = JSON.parse(localStorage.getItem("docs") || "[]");
      localStorage.setItem("docs", JSON.stringify([newDoc, ...existing]));

      setStatus("✅ Uploaded successfully!");
    } catch (err) {
      console.error(err);
      setStatus("❌ Upload failed. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        type="file"
        onChange={handleFile}
        disabled={loading}
        className="bg-gray-700 p-2 rounded cursor-pointer"
      />

      {/* Status message */}
      {status && (
        <p className="text-sm text-gray-300">{status}</p>
      )}
    </div>
  );
}
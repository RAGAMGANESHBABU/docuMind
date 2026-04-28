import { useState, useEffect } from "react";

export default function Sidebar() {
  const [docs, setDocs] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("docs");
    if (saved) setDocs(JSON.parse(saved));
  }, []);

  return (
    <div className="sidebar">
      <div className="logo">DocuMind</div>

      <div>
        <h4>Documents</h4>
        {docs.map((doc, i) => (
          <div key={i} className="doc">
            {doc.name}
            <br />
            <small>{doc.time}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
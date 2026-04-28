export default function Message({ msg }) {
  return (
    <div className={`mb-4 ${msg.role === "user" ? "text-right" : ""}`}>
      <div
        className={`inline-block px-4 py-2 rounded-xl ${
          msg.role === "user"
            ? "bg-indigo-600"
            : "bg-gray-700"
        }`}
      >
        {msg.text}
      </div>
    </div>
  );
}
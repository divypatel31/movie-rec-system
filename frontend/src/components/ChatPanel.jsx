import { useEffect, useRef, useState } from "react";

export default function ChatPanel({ socket }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    const onMessage = (msg) => setMessages((prev) => [...prev, msg]);
    socket.on("chat:message", onMessage);
    return () => socket.off("chat:message", onMessage);
  }, [socket]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit("chat:message", { text: text.trim() });
    setText("");
  };

  return (
    <div className="flex h-[420px] flex-col rounded-sm border border-marquee-line bg-marquee-surface lg:h-[560px]">
      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-sm text-marquee-muted">No messages yet — say hi.</p>
        )}
        {messages.map((m, i) =>
          m.system ? (
            <div key={i} className="text-center text-xs text-marquee-muted">
              {m.text}
            </div>
          ) : (
            <div key={i} className="text-sm leading-relaxed">
              <span style={{ color: m.color }} className="font-semibold">
                {m.username}
              </span>
              <span className="ml-2 text-marquee-text">{m.text}</span>
            </div>
          )
        )}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-marquee-line p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Send a message"
          className="flex-1 rounded-sm border border-marquee-line bg-marquee-bg px-3 py-2 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none"
        />
        <button className="rounded-sm bg-marquee-amber px-4 py-2 text-sm font-semibold text-marquee-bg hover:opacity-90">
          Send
        </button>
      </form>
    </div>
  );
}

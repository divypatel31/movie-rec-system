export default function PresenceBar({ users }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {users.slice(0, 6).map((u, i) => (
          <div
            key={i}
            title={u.username}
            style={{ background: u.color }}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-marquee-bg text-xs font-semibold text-marquee-bg"
          >
            {u.username.slice(0, 1).toUpperCase()}
          </div>
        ))}
      </div>
      <span className="text-xs text-marquee-muted">
        {users.length} {users.length === 1 ? "person" : "people"} watching
      </span>
    </div>
  );
}

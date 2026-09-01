export default function SearchBar({
  mode,
  title,
  onTitleChange,
  userId,
  onUserIdChange,
  onSubmit,
}) {
  const needsTitle = mode === "content" || mode === "hybrid";
  const needsUser = mode === "collaborative" || mode === "hybrid";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-3 sm:flex-row"
    >
      {needsTitle && (
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="A movie you like, e.g. Inception"
          className="flex-1 rounded-sm border border-marquee-line bg-marquee-surface px-4 py-3 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none"
        />
      )}
      {needsUser && (
        <input
          type="number"
          min="1"
          max="8"
          value={userId}
          onChange={(e) => onUserIdChange(e.target.value)}
          placeholder="User ID (1-8 in the sample data)"
          className="w-full rounded-sm border border-marquee-line bg-marquee-surface px-4 py-3 text-sm placeholder:text-marquee-muted focus:border-marquee-amber focus:outline-none sm:w-64"
        />
      )}
      <button
        type="submit"
        className="rounded-sm bg-marquee-amber px-6 py-3 text-sm font-semibold text-marquee-bg transition-opacity hover:opacity-90"
      >
        Get recommendations
      </button>
    </form>
  );
}

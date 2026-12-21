/**
 * Box of one admin action: title, short explanation, its form and the
 * backend command that does the same thing.
 */
export function ActionCard({
  title,
  description,
  command,
  danger = false,
  children,
}) {
  return (
    <section
      className={`flex flex-col gap-4 rounded-2xl border bg-gray-950 p-6 ${
        danger ? "border-red-900" : "border-gray-800"
      }`}
    >
      <header className="space-y-1">
        <h2
          className={`text-lg font-bold ${danger ? "text-red-400" : "text-white"}`}
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm text-gray-400 text-balance">{description}</p>
        )}
      </header>
      {children}
      {command && (
        <p className="text-xs text-gray-500">
          Equivale ao comando{" "}
          <code className="rounded bg-gray-900 px-1.5 py-0.5 font-mono text-gray-300 break-all">
            {command}
          </code>{" "}
          no backend.
        </p>
      )}
    </section>
  );
}

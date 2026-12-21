import { useEffect, useState } from "react";

function formatElapsed(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  return minutes > 0 ? `${minutes} min ${seconds % 60} s` : `${seconds} s`;
}

/** Progress of a running job, or its error when it failed. */
export function JobStatus({ job }) {
  const [now, setNow] = useState(() => Date.now());

  // ticks every second to update the elapsed time
  useEffect(() => {
    if (job.status !== "running") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [job.status]);

  if (job.status === "failed") {
    return (
      <p className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
        A operação falhou: {job.error}
      </p>
    );
  }

  if (job.status !== "running") return null;

  const { stage, current, total } = job.progress ?? {};
  const hasTotal = Number.isFinite(total) && total > 0;
  const percent = hasTotal ? Math.round((current / total) * 100) : null;

  return (
    <div className="space-y-2 rounded-xl border border-blue-900 bg-blue-950/30 p-3 text-sm">
      <div className="flex justify-between gap-4 text-gray-300">
        <span>
          {stage}
          {hasTotal && ` (${current} de ${total})`}
        </span>
        <span className="shrink-0 text-gray-400">
          {formatElapsed(now - new Date(job.started_at).getTime())}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-800">
        <div
          className={`h-full rounded-full bg-blue-600 transition-all ${hasTotal ? "" : "w-1/3 animate-pulse"}`}
          style={hasTotal ? { width: `${percent}%` } : undefined}
        />
      </div>
      <p className="text-xs text-gray-500">
        Roda no servidor: pode sair desta página, o andamento aparece aqui
        quando voltar.
      </p>
    </div>
  );
}

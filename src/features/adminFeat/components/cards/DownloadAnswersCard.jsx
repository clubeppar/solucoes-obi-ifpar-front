import { useState } from "react";

import { useNotification } from "@hooks";

import { ActionCard } from "../ActionCard";
import { JobStatus } from "../JobStatus";
import { YearsField } from "../YearsField";
import { parseYears, scriptCommand } from "../../utils";

const KIND = "download_zips";

export function DownloadErrors({ errors }) {
  const entries = Object.entries(errors ?? {});
  if (entries.length === 0) return null;

  return (
    <div className="rounded-xl border border-yellow-800 bg-yellow-950/40 p-3 text-sm">
      <p className="mb-1 font-semibold text-yellow-400">
        {entries.length} gabarito(s) com erro:
      </p>
      <ul className="space-y-1 text-gray-300">
        {entries.map(([url, message]) => (
          <li key={url} className="break-all">
            {url}: {message}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DownloadAnswersCard({ job, startJob, busy }) {
  const { showNotification } = useNotification();

  const [yearsText, setYearsText] = useState("");

  const myJob = job?.kind === KIND ? job : null;
  const running = myJob?.status === "running";
  const command = scriptCommand(
    "download_answers.py",
    parseYears(yearsText).years ?? [],
  );

  const handleRun = () => {
    const { years, invalid } = parseYears(yearsText);
    if (invalid.length) {
      showNotification("warning", `Ano(s) inválido(s): ${invalid.join(", ")}`);
      return;
    }
    startJob("/admin/download_zips", { years });
  };

  return (
    <ActionCard
      title="Baixar gabaritos"
      command={command}
      description="Baixa do site da OBI os gabaritos (casos de teste) que ainda não estão no servidor. Sem eles, a submissão de código da questão fica indisponível."
    >
      <YearsField value={yearsText} onChange={setYearsText} disabled={busy} />

      <button
        className="btn-info h-10 w-fit"
        onClick={handleRun}
        disabled={busy}
      >
        {running ? "Baixando..." : "Baixar"}
      </button>

      {myJob && <JobStatus job={myJob} />}
      {myJob?.status === "done" && (
        <div className="space-y-2 text-sm">
          <p className="text-gray-300">
            {myJob.result.downloaded} gabarito(s) baixado(s).
          </p>
          <DownloadErrors errors={myJob.result.errors} />
        </div>
      )}
    </ActionCard>
  );
}

import { useState } from "react";

import { useNotification } from "@hooks";

import { ActionCard } from "../ActionCard";
import { JobStatus } from "../JobStatus";
import { YearsField } from "../YearsField";
import {
  checkboxLabelClass,
  formatYears,
  parseYears,
  scriptCommand,
} from "../../utils";

const KIND = "update_urls";

export function UpdateQuestionsCard({ job, startJob, busy }) {
  const { showNotification } = useNotification();

  const [yearsText, setYearsText] = useState("");
  const [refresh, setRefresh] = useState(false);

  const myJob = job?.kind === KIND ? job : null;
  const running = myJob?.status === "running";
  const command = scriptCommand(
    "update_urls.py",
    parseYears(yearsText).years ?? [],
    refresh && "--refresh",
  );

  const handleRun = () => {
    const { years, invalid } = parseYears(yearsText);
    if (invalid.length) {
      showNotification("warning", `Ano(s) inválido(s): ${invalid.join(", ")}`);
      return;
    }
    startJob("/admin/update_urls", { years, refresh_existing: refresh });
  };

  return (
    <ActionCard
      title="Atualizar questões"
      command={command}
      description="Busca no site da OBI (provas passadas) os anos que ainda não estão no servidor. Marcando a opção abaixo, os anos que já existem também são lidos de novo, para preencher dados novos como o PDF da prova, sem perder os gabaritos já baixados."
    >
      <YearsField value={yearsText} onChange={setYearsText} disabled={busy} />

      <label className={checkboxLabelClass}>
        <input
          type="checkbox"
          checked={refresh}
          onChange={(e) => setRefresh(e.target.checked)}
          disabled={busy}
        />
        Ler de novo os anos que já existem
      </label>

      <button
        className="btn-info h-10 w-fit"
        onClick={handleRun}
        disabled={busy}
      >
        {running ? "Atualizando..." : "Atualizar"}
      </button>

      {myJob && <JobStatus job={myJob} />}
      {myJob?.status === "done" && (
        <p className="text-sm text-gray-300">
          {myJob.result.problems} questões lidas de{" "}
          {formatYears(myJob.result.years)}.
        </p>
      )}
    </ActionCard>
  );
}

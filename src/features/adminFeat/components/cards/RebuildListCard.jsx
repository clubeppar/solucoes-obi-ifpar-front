import { useEffect, useRef, useState } from "react";

import { useNotification } from "@hooks";

import { ActionCard } from "../ActionCard";
import { JobStatus } from "../JobStatus";
import { YearsField } from "../YearsField";
import { formatYears, parseYears, scriptCommand } from "../../utils";

const KIND = "clear_urls";
const CONFIRM_MS = 4000;

export function RebuildListCard({ job, startJob, busy }) {
  const { showNotification } = useNotification();

  const [yearsText, setYearsText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const timer = useRef(null);

  const myJob = job?.kind === KIND ? job : null;
  const running = myJob?.status === "running";
  const command = scriptCommand(
    "get_urls.py",
    parseYears(yearsText).years ?? [],
  );

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => clearTimer, []);

  const handleRun = () => {
    const { years, invalid } = parseYears(yearsText);
    if (invalid.length) {
      showNotification("warning", `Ano(s) inválido(s): ${invalid.join(", ")}`);
      return;
    }

    // dangerous: asks for a second click
    if (!confirming) {
      setConfirming(true);
      clearTimer();
      timer.current = setTimeout(() => setConfirming(false), CONFIRM_MS);
      return;
    }

    clearTimer();
    setConfirming(false);
    startJob("/admin/clear_urls", { years });
  };

  return (
    <ActionCard
      danger
      title="Recriar lista do zero"
      command={command}
      description="Lê de novo do site da OBI os anos escolhidos (ou todos) e substitui o que está no servidor. Todos os gabaritos desses anos voltam a constar como não baixados, e questões adicionadas por link nesses anos são removidas. Use só se a lista estiver corrompida."
    >
      <YearsField value={yearsText} onChange={setYearsText} disabled={busy} />

      <button
        className={`btn-info h-10 w-fit ${confirming ? "bg-red-700 hover:bg-red-600" : "bg-gray-700 hover:bg-gray-600"}`}
        onClick={handleRun}
        disabled={busy}
      >
        {running
          ? "Recriando..."
          : confirming
            ? `Confirmar: recriar ${yearsText.trim() ? "esses anos" : "TODOS os anos"}`
            : "Recriar"}
      </button>

      {myJob && <JobStatus job={myJob} />}
      {myJob?.status === "done" && (
        <p className="text-sm text-gray-300">
          {myJob.result.problems} questões lidas de{" "}
          {formatYears(myJob.result.years)}. Baixe os gabaritos de novo no card
          acima.
        </p>
      )}
    </ActionCard>
  );
}

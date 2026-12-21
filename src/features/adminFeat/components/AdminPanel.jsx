import { MdLogout } from "react-icons/md";

import { JOB_LABELS, useAdminJob } from "@hooks";

import { AddByLinkCard } from "./cards/AddByLinkCard";
import { DownloadAnswersCard } from "./cards/DownloadAnswersCard";
import { RebuildListCard } from "./cards/RebuildListCard";
import { UpdateQuestionsCard } from "./cards/UpdateQuestionsCard";

export function AdminPanel({ adminGet, adminPost, onLogout }) {
  const { job, startJob, busy } = useAdminJob({ adminGet, adminPost });
  const cardProps = { job, startJob, busy };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Painel administrativo</h1>
        <button
          className="flex items-center gap-2 rounded-xl border border-gray-700 px-4 py-2 text-sm transition hover:bg-gray-800 cursor-pointer"
          onClick={onLogout}
        >
          <MdLogout className="size-5" />
          Sair
        </button>
      </header>

      <p
        className={`sticky top-0 z-10 rounded-xl border p-4 text-sm ${
          busy
            ? "border-blue-900 bg-blue-950 text-blue-200"
            : "border-gray-800 bg-gray-950 text-gray-400"
        }`}
      >
        {busy
          ? `Em andamento: ${JOB_LABELS[job.kind] ?? job.kind}. As outras operações ficam bloqueadas até ela terminar.`
          : "As operações abaixo acessam o site da OBI e podem levar alguns minutos. Elas rodam no servidor, uma por vez, e você pode sair desta página enquanto rodam."}
      </p>

      <UpdateQuestionsCard {...cardProps} />
      <DownloadAnswersCard {...cardProps} />
      <AddByLinkCard {...cardProps} />
      <RebuildListCard {...cardProps} />
    </div>
  );
}

import { useState } from "react";

import { useNotification } from "@hooks";
import { getLevelLabel, phaseList } from "@feats/problemsFeat";

import { ActionCard } from "../ActionCard";
import { JobStatus } from "../JobStatus";
import { DownloadErrors } from "./DownloadAnswersCard";
import { checkboxLabelClass, inputClass, scriptCommand } from "../../utils";

const KIND = "add_questions_by_link";
const OBI_HOST = "olimpiada.ic.unicamp.br";

function isObiUrl(url) {
  try {
    return new URL(url).hostname === OBI_HOST;
  } catch {
    return false;
  }
}

function ProblemsTable({ result }) {
  const added = result.problems.filter((problem) => problem.new).length;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-800">
      <p className="border-b border-gray-800 px-3 py-2 text-sm text-gray-300">
        {result.problems.length} questão(ões) encontrada(s) em {result.year},{" "}
        {added} nova(s).
      </p>
      <table className="w-full text-sm">
        <thead className="bg-gray-900 text-gray-400">
          <tr>
            <th className="px-3 py-2 text-left">Nível</th>
            <th className="px-3 py-2 text-left">Questão</th>
            <th className="px-3 py-2 text-left">PDF</th>
            <th className="px-3 py-2 text-left"></th>
          </tr>
        </thead>
        <tbody>
          {result.problems.map((problem) => (
            <tr
              key={problem.level + problem.name}
              className="border-t border-gray-800"
            >
              <td className="px-3 py-2">
                {getLevelLabel(problem.level) || "Sem nível"}
              </td>
              <td className="px-3 py-2 capitalize">{problem.name}</td>
              <td className="px-3 py-2">
                {problem.pdf ? (
                  <a
                    href={problem.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    abrir
                  </a>
                ) : (
                  <span className="text-gray-500">não encontrado</span>
                )}
              </td>
              <td className="px-3 py-2 text-right">
                {problem.new ? (
                  <span className="text-green-400">nova</span>
                ) : (
                  <span className="text-gray-500">já existia</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {result.download && (
        <div className="space-y-2 border-t border-gray-800 px-3 py-2 text-sm text-gray-300">
          <p>{result.download.downloaded} gabarito(s) baixado(s).</p>
          <DownloadErrors errors={result.download.errors} />
        </div>
      )}
    </div>
  );
}

export function AddByLinkCard({ job, startJob, busy }) {
  const { showNotification } = useNotification();

  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [phase, setPhase] = useState("1");
  const [url, setUrl] = useState("");
  const [download, setDownload] = useState(true);

  const myJob = job?.kind === KIND ? job : null;
  const running = myJob?.status === "running";
  const command = [
    scriptCommand(
      "add_by_link.py",
      year || "<ano>",
      phase,
      url.trim() || "<link>",
    ),
    download && scriptCommand("download_answers.py", year || "<ano>"),
  ]
    .filter(Boolean)
    .join(" && ");

  const handleRun = () => {
    if (!/^\d{4}$/.test(year)) {
      showNotification("warning", "Informe um ano com 4 dígitos");
      return;
    }
    if (!isObiUrl(url.trim())) {
      showNotification("warning", `O link deve ser do site ${OBI_HOST}`);
      return;
    }
    startJob("/admin/add_questions_by_link", {
      year,
      phase,
      url: url.trim(),
      download,
    });
  };

  return (
    <ActionCard
      title="Adicionar questões por link"
      command={command}
      description="Para páginas da OBI fora do padrão das provas passadas (ex.: a página de cadernos de uma prova recente). Os níveis e o PDF da prova são lidos dos títulos da página."
    >
      <div className="grid gap-3 sm:grid-cols-[8rem_12rem_1fr]">
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Ano
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            className={inputClass}
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
            disabled={busy}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Fase
          <select
            className={inputClass}
            value={phase}
            onChange={(e) => setPhase(e.target.value)}
            disabled={busy}
          >
            {phaseList.map((item) => (
              <option key={item.key} value={item.key}>
                {item.value}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Link da página
          <input
            type="url"
            className={inputClass}
            placeholder={`https://${OBI_HOST}/resultados/fase1/programacao/cadernos/`}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={busy}
          />
        </label>
      </div>

      <label className={checkboxLabelClass}>
        <input
          type="checkbox"
          checked={download}
          onChange={(e) => setDownload(e.target.checked)}
          disabled={busy}
        />
        Baixar os gabaritos desse ano em seguida
      </label>

      <button
        className="btn-info h-10 w-fit"
        onClick={handleRun}
        disabled={busy}
      >
        {running ? "Adicionando..." : "Adicionar"}
      </button>

      {myJob && <JobStatus job={myJob} />}
      {myJob?.status === "done" && <ProblemsTable result={myJob.result} />}
    </ActionCard>
  );
}

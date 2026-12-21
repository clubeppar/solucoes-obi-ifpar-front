import { useEffect, useState, useSyncExternalStore } from "react";

import { MdOutlineFileUpload } from "react-icons/md";
import { IoIosWarning } from "react-icons/io";
import { FaLaptopCode, FaRegFilePdf } from "react-icons/fa";

import {
  HeaderProblem,
  InputProblem,
  ResultsProblem,
  EmptySelectionProblem,
  CompileError,
  Ide,
  hasSavedCode,
  subscribeSavedCode,
} from "@feats/problemsFeat";

import { Footer } from "@components/Footer";

import { useFetch, useNotification } from "@hooks";

export function ProblemsLayout({ selection, clearSelection }) {
  const { year, level, phase, problem, flag, pdf } = selection;
  const storageKey =
    year && phase && problem
      ? `obi-code:${[year, level ?? "", phase, problem]
          .map((value) => String(value).trim().toLowerCase())
          .join(":")}`
      : null;

  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState(null);

  const [submitDataInfo, setSubmitDataInfo] = useState(null);
  const [subtasks, setSubtasks] = useState(null);
  const [compileError, setCompileError] = useState(null);

  const [IDEOpen, setIDEOpen] = useState(false);

  // the code lives in localStorage (outside React): re-read whenever it changes
  const ideHasCode = useSyncExternalStore(subscribeSavedCode, () =>
    hasSavedCode(storageKey),
  );

  const { post } = useFetch();
  const { showNotification } = useNotification();

  const isEmptySelection = !problem;

  const handleSetFile = (event) => {
    const selectedFile = event.target.files[0];

    setFileName(selectedFile.name);
    setFile(selectedFile);
  };

  const handleClearFile = () => {
    setFileName("");
    setFile(null);
  };

  const handleUpload = async (editorSubmission = null) => {
    const submissionFileName = editorSubmission?.filename ?? fileName;
    const submissionFile = editorSubmission?.file ?? file;

    if (!submissionFileName || submissionFile == null) return;

    const codeText =
      typeof submissionFile === "string"
        ? submissionFile
        : await submissionFile.text();

    const body = {
      year: year.toLowerCase(),
      phase: phase.toLowerCase(),
      level: (level ?? "").toLowerCase(),
      name: problem.toLowerCase(),
      filename: submissionFileName,
      file: codeText,
    };
    try {
      const data = await post("/questions/validate", body);

      const { subtasks, ...dataInfo } = data;

      setSubtasks(subtasks);
      setSubmitDataInfo(dataInfo);
      setCompileError(null);

      handleClearFile();
    } catch (err) {
      setSubtasks(null);
      setSubmitDataInfo(null);

      // 422: the code did not compile; anything else is a request/server error
      if (err.status === 422) {
        setCompileError([err, submissionFileName]);
      } else {
        setCompileError(null);
        showNotification("error", err.message);
      }
    }
    setIDEOpen(false);
  };

  useEffect(() => {
    const clearFile = () => {
      setFileName("");
      setFile(null);
      setSubmitDataInfo(null);
      setSubtasks(null);
      setCompileError(null);
    };

    clearFile();
  }, [selection]);

  return (
    <div className="mainpage-layout scrollbar flex flex-col">
      {isEmptySelection ? (
        <EmptySelectionProblem />
      ) : (
        <>
          <HeaderProblem
            year={year}
            fase={phase}
            level={level}
            question={problem}
            isEmpty={isEmptySelection}
            clearSelection={clearSelection}
          />

          <div className="header-wrapper">
            <div className="header-content">
              <h1 className="text-2xl">{problem}</h1>
              <div className="flex gap-2">
                <div className="flex items-center gap-2">
                  {pdf ? (
                    <a
                      className="header-btn-submit"
                      href={pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Abrir o PDF da prova no site da OBI"
                    >
                      <FaRegFilePdf className="mr-1 w-6 h-6" />
                      Ver prova
                    </a>
                  ) : (
                    <button
                      className="header-btn-submit"
                      disabled
                      title="O PDF da prova dessa questão não está disponível"
                    >
                      <FaRegFilePdf className="mr-1 w-6 h-6" />
                      Ver prova
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="header-btn-submit"
                    onClick={() => setIDEOpen(true)}
                  >
                    <FaLaptopCode className="mr-1 w-6 h-6" />
                    {ideHasCode ? "Continuar na IDE" : "Abrir IDE"}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={file == null || file.size / 1024 == 0 || !flag}
                    className="header-btn-submit"
                    onClick={() => handleUpload()}
                  >
                    <MdOutlineFileUpload className="mr-1 w-6 h-6" />
                    Enviar questão
                  </button>
                </div>
              </div>
            </div>
          </div>

          <InputProblem
            fileName={fileName}
            file={file}
            onFileChange={handleSetFile}
            clearFile={handleClearFile}
            problem={problem.toLowerCase()}
          />

          <div className="header-wrapper">
            {flag ? null : (
              <div className="flex items-center gap-3 m-3 p-3 bg-red-700/40 rounded-2xl border-red-900 border">
                <IoIosWarning className="size-5 text-red-300" />
                <p className="font-semibold text-white">
                  Infelizmente o gabarito desse problema não é disponibilizado
                  :/
                </p>
              </div>
            )}
          </div>

          {subtasks && (
            <div>
              <div className="mx-6 my-4 space-y-1">
                <h4 className="text-xl font-bold">Resultados</h4>
                <p className="text-sm font-semibold text-gray-400">
                  Tempo de execução e uso de memória em cada subtarefa
                </p>
                <p className="text-sm font-semibold text-gray-400">
                  Esses dados não serão salvos
                </p>
              </div>

              <ResultsProblem
                submitDataInfo={submitDataInfo}
                subtasks={subtasks}
              />
            </div>
          )}

          {compileError && <CompileError message={compileError} />}
        </>
      )}
      <div className="col-span-full mt-auto">
        <Footer />
      </div>

      {IDEOpen && (
        <Ide
          closeIDE={() => setIDEOpen(false)}
          problemName={problem.toLowerCase()}
          submitCode={handleUpload}
          storageKey={storageKey}
          canSubmit={Boolean(flag)}
        />
      )}
    </div>
  );
}

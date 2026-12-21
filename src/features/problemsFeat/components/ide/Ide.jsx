import { Editor } from "@monaco-editor/react";

import { IoClose } from "react-icons/io5";
import { MdRestartAlt } from "react-icons/md";

import { useState, useEffect, useRef } from "react";

import { LanguagesDropdown } from "./LanguagesDropdown";
import { languageConfig } from "./constants";
import {
  getDefaultCode,
  isDefaultCode,
  loadIdeState,
  saveIdeState,
} from "./codeStorage";

// * O nome do arquivo deve ser o nome da questão . a extensão; por exemplo: "jogo.cpp" ou "arara.java"

const RESET_CONFIRM_MS = 3000;

export function Ide({
  closeIDE,
  problemName,
  submitCode,
  storageKey,
  canSubmit = true,
}) {
  // read once when the IDE opens: code of every language + language to open
  const [initialState] = useState(() => loadIdeState(storageKey, problemName));
  const [selectedLanguage, setSelectedLanguage] = useState(
    initialState.language,
  );
  const [codeByLanguage, setCodeByLanguage] = useState(
    initialState.codeByLanguage,
  );

  // "restore initial code" asks for a second click instead of a browser dialog
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimer = useRef(null);

  const code = codeByLanguage[selectedLanguage];
  const currentLanguage = languageConfig[selectedLanguage];
  const isUntouched = isDefaultCode(selectedLanguage, code, problemName);

  const persist = (codes, language) =>
    saveIdeState(storageKey, problemName, codes, language);

  const updateCode = (value) => {
    const nextCodes = { ...codeByLanguage, [selectedLanguage]: value ?? "" };
    setCodeByLanguage(nextCodes);
    persist(nextCodes, selectedLanguage);
  };

  const changeLanguage = (language) => {
    setSelectedLanguage(language);
    setConfirmReset(false);
    persist(codeByLanguage, language);
  };

  const clearResetTimer = () => {
    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      clearResetTimer();
      resetTimer.current = setTimeout(
        () => setConfirmReset(false),
        RESET_CONFIRM_MS,
      );
      return;
    }

    clearResetTimer();
    setConfirmReset(false);
    updateCode(getDefaultCode(selectedLanguage, problemName));
  };

  useEffect(() => clearResetTimer, []);

  // Esc closes the IDE. Monaco marks the event as handled when Esc is used to
  // close one of its own popups (autocomplete, search...), so those are ignored
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeIDE();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeIDE]);

  function onSubmit() {
    if (!canSubmit) return;
    submitCode({
      filename: `${problemName}${currentLanguage.extension}`,
      file: code,
    });
  }

  return (
    <>
      <div onClick={closeIDE} className="filtermodal-bg-container">
        <div onClick={(e) => e.stopPropagation()} className="w-[75%]">
          <div className="bg-gray-900 rounded-lg w-full">
            <div className="flex justify-between items-center p-5 pb-1">
              <h2 className="text-lg font-semibold text-white">
                Editor de Código
              </h2>
              <div className="flex items-center gap-4">
                <button
                  className="header-btn-submit"
                  onClick={onSubmit}
                  disabled={!canSubmit}
                  title={
                    canSubmit
                      ? undefined
                      : "O gabarito desse problema não é disponibilizado"
                  }
                >
                  Enviar questão
                </button>
                <button
                  className="rounded-md text-white transition hover:cursor-pointer hover:text-blue-600"
                  onClick={closeIDE}
                  title="Fechar (Esc). O código continua salvo"
                >
                  <IoClose className="size-8" />
                </button>
              </div>
            </div>

            <p className="px-5 pt-1 text-xs text-gray-400">
              Seu código é salvo automaticamente neste navegador, mesmo se você
              fechar a página. Ele fica só no seu computador: some se você
              limpar os dados do navegador ou usar outro dispositivo.
            </p>

            <LanguagesDropdown
              selectedLanguage={selectedLanguage}
              arrayValues={Object.entries(languageConfig).map(
                ([key, value]) => ({
                  key,
                  value: value.name,
                }),
              )}
              onSelect={changeLanguage}
            />

            <div className="px-5">
              <Editor
                value={code}
                onChange={updateCode}
                key={selectedLanguage}
                height="50vh"
                language={currentLanguage.editorLanguage}
                theme="vs-dark"
              />
            </div>

            <div className="flex justify-end px-5 py-3">
              <button
                type="button"
                onClick={handleReset}
                disabled={isUntouched}
                className={`flex items-center gap-1 text-sm transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  confirmReset
                    ? "text-red-400 hover:text-red-300"
                    : "text-gray-400 hover:text-white"
                }`}
                title={`Apaga o código em ${currentLanguage.name} desta questão`}
              >
                <MdRestartAlt className="size-5" />
                {confirmReset
                  ? "Clique de novo para apagar o código"
                  : "Restaurar código inicial"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

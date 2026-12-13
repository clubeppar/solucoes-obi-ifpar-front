import { useState } from "react";

import { Topbar } from "@components/Topbar";

import { ProblemsLayout, ProblemsSidebar } from "@feats/problemsFeat";

export function ProblemsPage() {
  const [mainSelection, setMainSelection] = useState({
    year: "",
    phase: "",
    level: "",
    problem: "",
    flag: "",
    pdf: "",
  });

  const handleClearSelection = () => {
    setMainSelection({
      year: "",
      phase: "",
      level: "",
      problem: "",
      flag: "",
      pdf: "",
    });
  };

  return (
    <div className="grid-layout">
      <ProblemsSidebar
        onQuestionSelect={setMainSelection}
        activeQuestion={mainSelection}
      />

      <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)]">
        <div className="bg-gray-950">
          <Topbar collapsed={true} />
        </div>

        <ProblemsLayout
          selection={mainSelection}
          clearSelection={handleClearSelection}
        />
      </div>
    </div>
  );
}

import capivara_baloes from "@images/others/capivara_baloes.svg";

export function EmptySelectionProblem() {
  return (
    <div className="flex flex-col h-full w-full items-center justify-center">
      <img
        src={capivara_baloes}
        alt="Capivara flutuando, presa a três balões"
        className="w-64"
      />
      <p className="text-2xl text-gray-500 text-center">
        Nenhum problema selecionado ainda
      </p>
    </div>
  );
}

import { inputClass } from "../utils";

export function YearsField({ value, onChange, disabled }) {
  return (
    <label className="flex flex-col gap-1 text-sm text-gray-300">
      Anos (opcional)
      <input
        type="text"
        className={inputClass}
        placeholder="Todos os anos. Ex.: 2025, 2024"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    </label>
  );
}

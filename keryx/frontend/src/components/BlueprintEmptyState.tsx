interface BlueprintEmptyStateProps {
  titulo: string;
  descricao: string;
  acaoLabel?: string;
  onAcao?: () => void;
}

/**
 * Empty state didático com ilustração técnica em linhas finas estilo blueprint.
 */
export function BlueprintEmptyState({
  titulo,
  descricao,
  acaoLabel,
  onAcao,
}: BlueprintEmptyStateProps) {
  return (
    <div className="bg-white border border-dashed border-[#CBD5E1] rounded-xl p-10 text-center flex flex-col items-center justify-center">
      <svg
        width="88"
        height="64"
        viewBox="0 0 88 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-4 text-slate-400"
      >
        <rect x="6" y="8" width="76" height="48" rx="6" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M22 24H66M22 34H54M22 44H42" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="64" cy="40" r="8" stroke="#06B6D4" strokeWidth="1.5" />
        <path d="M64 36.5V43.5M60.5 40H67.5" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <h3 className="text-base font-semibold text-[#0F172A]">{titulo}</h3>
      <p className="text-sm text-slate-500 max-w-md mt-1">{descricao}</p>
      {acaoLabel && onAcao && (
        <button
          onClick={onAcao}
          className="mt-5 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-medium transition-colors cursor-pointer"
        >
          {acaoLabel}
        </button>
      )}
    </div>
  );
}

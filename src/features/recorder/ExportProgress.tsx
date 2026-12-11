interface ExportProgressProps {
  noun: "MP4" | "GIF";
  fraction: number;
  onCancel: (() => void) | undefined;
}

export function ExportProgress({ noun, fraction, onCancel }: ExportProgressProps) {
  const percent = Math.round(fraction * 100);
  return (
    <div>
      <p className="mb-2 flex justify-between font-semibold">
        <span>Making your {noun}</span>
        <span className="tabular-nums">{percent}%</span>
      </p>
      <div role="progressbar" aria-label={`Making your ${noun}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-5 bg-white/25">
        <div className="h-full bg-white transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
        <p>You can use other tabs while this finishes.</p>
        {onCancel && (
          <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

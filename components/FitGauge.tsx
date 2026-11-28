// Fit score as a ring gauge, like a dial on the dashboard. Shared by the
// landing hero's example shortlist and the real results page.
export function fitTier(score: number): { color: string; label: string } {
  if (score > 80) return { color: "var(--color-go)", label: "Great fit" };
  if (score >= 60) return { color: "var(--color-caution)", label: "Good fit" };
  return { color: "var(--color-stop)", label: "Worth a look" };
}

export function FitGauge({ score, size = 64, showLabel = true }: { score: number; size?: number; showLabel?: boolean }) {
  const { color, label } = fitTier(score);
  const r = 26;
  const c = 2 * Math.PI * r;
  const filled = (Math.max(0, Math.min(100, score)) / 100) * c;
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`Fit score ${score} out of 100`}>
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-line)" strokeWidth="7" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
          transform="rotate(-90 32 32)"
        />
        <text x="32" y="37" textAnchor="middle" className="fill-ink text-[17px] font-extrabold">
          {score}
        </text>
      </svg>
      {showLabel && (
        <span className="text-sm font-bold" style={{ color }}>
          {label}
        </span>
      )}
    </div>
  );
}

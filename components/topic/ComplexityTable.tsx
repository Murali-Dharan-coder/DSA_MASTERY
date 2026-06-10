"use client";

interface ComplexityProps {
  timeAvg: string;
  timeWorst: string;
  space: string;
}

export function ComplexityTable({ timeAvg, timeWorst, space }: ComplexityProps) {
  return (
    <div className="glass-card overflow-hidden mb-8">
      <div className="bg-[var(--bg-tertiary)] px-6 py-4 border-b border-[var(--border)]">
        <h3 className="font-bold text-[var(--text-primary)]">Complexity Analysis</h3>
      </div>
      <div className="p-0">
        <table className="w-full text-left">
          <tbody>
            <tr className="border-b border-[var(--border)] group hover:bg-[var(--glass-bg)] transition-colors">
              <td className="px-6 py-4 text-[var(--text-secondary)] font-medium w-1/3">Time Complexity (Average)</td>
              <td className="px-6 py-4 font-mono font-bold text-[var(--accent-blue)]">{timeAvg}</td>
            </tr>
            <tr className="border-b border-[var(--border)] group hover:bg-[var(--glass-bg)] transition-colors">
              <td className="px-6 py-4 text-[var(--text-secondary)] font-medium">Time Complexity (Worst)</td>
              <td className="px-6 py-4 font-mono font-bold text-[var(--danger)]">{timeWorst}</td>
            </tr>
            <tr className="group hover:bg-[var(--glass-bg)] transition-colors">
              <td className="px-6 py-4 text-[var(--text-secondary)] font-medium">Space Complexity</td>
              <td className="px-6 py-4 font-mono font-bold text-[var(--accent-purple)]">{space}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

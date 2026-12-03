'use client';

export type TableSkeletonTheme = 'emerald' | 'amber' | 'blue';

export interface TableSkeletonProps {
  rows?: number;
  theme?: TableSkeletonTheme;
}

const accentTintMap: Record<TableSkeletonTheme, string> = {
  emerald: 'from-emerald-500/15 to-teal-500/15',
  amber: 'from-amber-500/15 to-orange-500/15',
  blue: 'from-blue-500/15 via-indigo-500/10 to-violet-500/15',
};

export default function TableSkeleton({
  rows = 5,
  theme = 'blue',
}: TableSkeletonProps) {
  const accentTint = accentTintMap[theme];

  return (
    <>
      {Array.from({ length: Math.max(1, rows) }).map((_, index) => (
        <tr
          key={index}
          className="border-border/70 animate-pulse border-b last:border-b-0"
        >
          {/* # */}
          <td className="px-4 py-3.5 text-center">
            <div className="bg-muted mx-auto h-7 w-7 rounded-lg" />
          </td>

          {/* IMAGE */}
          <td className="px-4 py-3.5">
            <div
              className={`border-border/50 h-14 w-20 rounded-xl border bg-gradient-to-br ${accentTint}`}
            />
          </td>

          {/* CODE */}
          <td className="px-4 py-3.5">
            <div
              className={`h-6 w-20 rounded-lg bg-gradient-to-r ${accentTint}`}
            />
          </td>

          {/* MODEL */}
          <td className="px-4 py-3.5">
            <div className="bg-muted h-4 w-36 rounded-md" />
          </td>

          {/* BRAND */}
          <td className="px-4 py-3.5">
            <div className="bg-muted/80 h-4 w-28 rounded-md" />
          </td>

          {/* LICENSE PLATE */}
          <td className="px-4 py-3.5">
            <div className="bg-muted h-6 w-24 rounded-md" />
          </td>

          {/* STATUS */}
          <td className="px-4 py-3.5">
            <div
              className={`h-6 w-20 rounded-full bg-gradient-to-r ${accentTint}`}
            />
          </td>

          {/* ACTION */}
          <td className="px-4 py-3.5">
            <div className="flex items-center justify-end gap-2">
              <div
                className={`h-9 w-16 rounded-xl bg-gradient-to-r ${accentTint}`}
              />
              <div className="h-9 w-9 rounded-xl bg-rose-500/10" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

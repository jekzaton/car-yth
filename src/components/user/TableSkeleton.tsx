'use client';

export interface UserTableSkeletonProps {
  rows?: number;
}

export default function TableSkeleton({ rows = 5 }: UserTableSkeletonProps) {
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

          {/* USER AVATAR + NAME / POSITION */}
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 ring-1 ring-inset ring-blue-500/15" />

              <div className="space-y-1.5">
                <div className="bg-muted h-3.5 w-36 rounded-md" />
                <div className="bg-muted/70 h-3 w-24 rounded-md" />
              </div>
            </div>
          </td>

          {/* DEPARTMENT */}
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 shrink-0 rounded bg-indigo-500/15" />
              <div className="bg-muted h-3.5 w-28 rounded-md" />
            </div>
          </td>

          {/* SYSTEM BADGE */}
          <td className="px-4 py-3.5">
            <div className="h-7 w-28 rounded-lg bg-gradient-to-r from-sky-500/15 to-blue-500/15 ring-1 ring-inset ring-sky-500/15" />
          </td>

          {/* STATUS SWITCH */}
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-2">
              <div className="bg-muted h-6 w-11 rounded-full" />
              <div className="bg-muted/70 h-3 w-10 rounded" />
            </div>
          </td>

          {/* ROLE LEVEL BADGE */}
          <td className="px-4 py-3.5">
            <div className="h-6 w-20 rounded-full bg-gradient-to-r from-violet-500/15 to-purple-500/15 ring-1 ring-inset ring-violet-500/15" />
          </td>

          {/* UPDATED AT */}
          <td className="px-4 py-3.5">
            <div className="h-6 w-24 rounded-lg bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/15" />
          </td>

          {/* ACTIONS */}
          <td className="px-4 py-3.5">
            <div className="flex items-center justify-end gap-2">
              <div className="h-9 w-16 rounded-xl bg-gradient-to-r from-blue-500/15 to-indigo-500/15" />
              <div className="h-9 w-9 rounded-xl bg-rose-500/10" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="space-y-6 p-6">
      {/* Title */}
      <Skeleton className="h-9 w-48" />

      {/* Tab list skeleton */}
      <div className="flex gap-2 bg-muted/50 p-1 rounded-lg w-fit">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-36 rounded-md" />
        ))}
      </div>

      {/* Table header */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-36 rounded-xl" />
        </div>
        <div className="p-6 space-y-3">
          {/* Table rows */}
          <div className="grid grid-cols-5 gap-4 pb-3 border-b border-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="grid grid-cols-5 gap-4 py-2">
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="h-5 w-full" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

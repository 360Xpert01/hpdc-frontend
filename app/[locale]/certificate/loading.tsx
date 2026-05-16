import { Skeleton } from "@/components/ui/skeleton";

export default function CertificateLoading() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Action bar */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-28 rounded-md" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-24 rounded-md" />
          </div>
        </div>

        {/* Certificate card */}
        <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
          {/* Header band */}
          <div className="bg-primary/10 px-8 py-6 flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-6 w-48 bg-primary/20" />
              <Skeleton className="h-4 w-32 bg-primary/20" />
            </div>
            <Skeleton className="h-16 w-16 rounded-full bg-primary/20" />
          </div>

          {/* Body */}
          <div className="p-8 space-y-6">
            {/* Company info */}
            <div className="space-y-3">
              <Skeleton className="h-8 w-72" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-5 w-56" />
            </div>

            {/* Divider */}
            <div className="border-t border-border" />

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-5 w-32" />
                </div>
              ))}
            </div>

            {/* QR code */}
            <div className="flex justify-center pt-4">
              <Skeleton className="h-32 w-32 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

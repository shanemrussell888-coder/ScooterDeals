import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function DealCardSkeleton() {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="text-right space-y-1">
          <Skeleton className="h-6 w-16 ml-auto" />
          <Skeleton className="h-3 w-8 ml-auto" />
        </div>
      </div>
      <Skeleton className="h-12 w-full mt-3" />
      <div className="flex items-center gap-2 mt-3">
        <Skeleton className="h-9 flex-1" />
        <Skeleton className="h-9 w-9" />
      </div>
    </Card>
  );
}

export function DealListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <DealCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function CompactDealSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
      <Skeleton className="w-10 h-10 rounded-full shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-6 w-12" />
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div className="w-full h-full bg-muted animate-pulse flex items-center justify-center">
      <div className="text-center">
        <Skeleton className="w-12 h-12 rounded-full mx-auto mb-2" />
        <Skeleton className="h-4 w-24 mx-auto" />
      </div>
    </div>
  );
}

export function PromoBannerSkeleton() {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="text-right space-y-1">
          <Skeleton className="h-6 w-12 ml-auto" />
          <Skeleton className="h-3 w-16 ml-auto" />
        </div>
      </div>
    </Card>
  );
}

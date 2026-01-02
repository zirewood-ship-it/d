import { Skeleton } from "@/components/ui/skeleton";

const ServiceCardSkeleton = () => {
  return (
    <div className="relative p-6 rounded-xl bg-card border border-border overflow-hidden">
      {/* Header: Icon + Title */}
      <div className="flex items-center gap-4 mb-3">
        <Skeleton className="w-12 h-12 rounded-lg" />
        <Skeleton className="h-5 w-40" />
      </div>

      {/* Focus Text */}
      <div className="pl-16 mb-4">
        <Skeleton className="h-4 w-48" />
      </div>

      {/* Divider */}
      <div className="border-t border-border/50 my-4" />

      {/* Features Checklist */}
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-start gap-2">
            <Skeleton className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5" />
            <Skeleton className="h-4 w-full" style={{ width: `${70 + Math.random() * 30}%` }} />
          </div>
        ))}
      </div>

      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-pulse" />
    </div>
  );
};

export default ServiceCardSkeleton;

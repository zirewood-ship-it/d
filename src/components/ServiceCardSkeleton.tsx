import { Skeleton } from "@/components/ui/skeleton";

const ServiceCardSkeleton = () => {
  return (
    <div className="relative p-6 rounded-xl bg-card border border-border overflow-hidden">
      {/* Header: Icon + Title */}
      <div className="flex items-center gap-4 mb-3">
        <Skeleton className="w-12 h-12 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
        </div>
      </div>

      {/* Focus Text */}
      <div className="pl-16 mb-4">
        <Skeleton className="h-4 w-48" />
      </div>

      {/* Divider */}
      <div className="border-t border-border/50 my-4" />

      {/* Features Checklist */}
      <div className="space-y-3">
        {[85, 70, 90, 60].map((width, index) => (
          <div key={index} className="flex items-start gap-2">
            <Skeleton className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5" />
            <Skeleton className="h-4" style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServiceCardSkeleton;

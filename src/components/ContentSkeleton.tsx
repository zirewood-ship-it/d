import { Skeleton } from "@/components/ui/skeleton";

interface ContentSkeletonProps {
  variant?: "card" | "list" | "article" | "grid";
  count?: number;
}

const ContentSkeleton = ({ variant = "card", count = 1 }: ContentSkeletonProps) => {
  const items = Array.from({ length: count });

  if (variant === "article") {
    return (
      <div className="space-y-6">
        {/* Title */}
        <Skeleton className="h-10 w-3/4" />
        
        {/* Meta */}
        <div className="flex gap-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-20" />
        </div>

        {/* Featured Image */}
        <Skeleton className="w-full h-64 md:h-96 rounded-xl" />

        {/* Content paragraphs */}
        <div className="space-y-4">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>

        {/* Subheading */}
        <Skeleton className="h-7 w-1/2 mt-8" />

        {/* More content */}
        <div className="space-y-4">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div className="space-y-4">
        {items.map((_, index) => (
          <div key={index} className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card">
            <Skeleton className="w-12 h-12 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-8 w-20 rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((_, index) => (
          <div key={index} className="rounded-xl border border-border bg-card overflow-hidden">
            <Skeleton className="w-full aspect-video" />
            <div className="p-4 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default card variant
  return (
    <div className="space-y-4">
      {items.map((_, index) => (
        <div key={index} className="p-6 rounded-xl border border-border bg-card space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-14 h-14 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
};

export default ContentSkeleton;
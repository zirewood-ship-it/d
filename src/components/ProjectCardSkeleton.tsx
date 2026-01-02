import { Skeleton } from "@/components/ui/skeleton";

const ProjectCardSkeleton = () => {
  return (
    <div className="relative h-80 w-full rounded-xl overflow-hidden border border-border bg-card">
      {/* Image skeleton */}
      <Skeleton className="w-full h-full absolute inset-0" />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
      
      {/* Content skeleton */}
      <div className="absolute bottom-4 left-4 right-4 space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      
      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-pulse" />
    </div>
  );
};

export default ProjectCardSkeleton;

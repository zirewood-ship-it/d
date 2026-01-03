import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  shimmer?: boolean;
}

function Skeleton({ className, shimmer = true, ...props }: SkeletonProps) {
  return (
    <div 
      className={cn(
        "relative rounded-md bg-muted overflow-hidden",
        className
      )} 
      {...props}
    >
      {shimmer && (
        <div 
          className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-foreground/5 to-transparent"
          style={{
            backgroundSize: "200% 100%",
          }}
        />
      )}
    </div>
  );
}

export { Skeleton };

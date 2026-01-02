import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";

interface PullToRefreshIndicatorProps {
  pullDistance: number;
  isRefreshing: boolean;
  isReadyToRefresh: boolean;
  threshold?: number;
}

const PullToRefreshIndicator = ({
  pullDistance,
  isRefreshing,
  isReadyToRefresh,
  threshold = 80,
}: PullToRefreshIndicatorProps) => {
  const progress = Math.min(pullDistance / threshold, 1);
  const opacity = Math.min(pullDistance / 40, 1);

  if (pullDistance === 0 && !isRefreshing) return null;

  return (
    <motion.div
      className="absolute left-1/2 -translate-x-1/2 z-20 flex items-center justify-center"
      style={{
        top: pullDistance - 40,
      }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: isRefreshing ? 1 : opacity,
        scale: isRefreshing ? 1 : 0.5 + progress * 0.5,
      }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isReadyToRefresh || isRefreshing
            ? "bg-primary text-primary-foreground"
            : "bg-card border border-border text-muted-foreground"
        }`}
      >
        <RefreshCw
          className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`}
          style={{
            transform: isRefreshing ? undefined : `rotate(${progress * 180}deg)`,
          }}
        />
      </div>
    </motion.div>
  );
};

export default PullToRefreshIndicator;

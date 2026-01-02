const CodeWindow = () => {
  return (
    <div className="relative w-full max-w-lg animate-float">
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 blur-3xl rounded-3xl" />
      
      {/* Window frame */}
      <div className="relative glassmorphism rounded-xl overflow-hidden border-gradient">
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs text-muted-foreground ml-2 font-mono">ecosystem.config.ts</span>
        </div>

        {/* Code content */}
        <div className="p-6 font-mono text-sm leading-relaxed">
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">1</span>
            <span>
              <span className="text-purple-400">const</span>
              <span className="text-foreground"> ecosystem </span>
              <span className="text-primary">=</span>
              <span className="text-foreground"> {"{"}</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">2</span>
            <span>
              <span className="text-foreground">  scalability: </span>
              <span className="text-accent">"infinite"</span>
              <span className="text-foreground">,</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">3</span>
            <span>
              <span className="text-foreground">  performance: </span>
              <span className="text-accent">"blazing"</span>
              <span className="text-foreground">,</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">4</span>
            <span>
              <span className="text-foreground">  design: </span>
              <span className="text-accent">"custom"</span>
              <span className="text-foreground">,</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">5</span>
            <span>
              <span className="text-foreground">  templates: </span>
              <span className="text-primary">null</span>
              <span className="text-muted-foreground"> // never</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">6</span>
            <span className="text-foreground">{"};"}</span>
          </div>
        </div>

        {/* Cursor blink */}
        <div className="absolute bottom-6 right-6">
          <div className="w-2 h-5 bg-accent animate-pulse-glow" />
        </div>
      </div>
    </div>
  );
};

export default CodeWindow;

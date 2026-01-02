const CodeWindow = () => {
  return (
    <div className="relative w-full max-w-lg animate-float">
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 blur-3xl rounded-3xl" />
      
      {/* Window frame */}
      <div className="relative glassmorphism rounded-xl overflow-hidden border-gradient">
        {/* Mac-style title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-card/50">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="text-xs text-muted-foreground ml-2 font-mono">marketing-as-code.ts</span>
        </div>

        {/* Code content */}
        <div className="p-6 font-mono text-sm leading-relaxed">
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">1</span>
            <span>
              <span className="text-purple-400">const</span>
              <span className="text-foreground"> codaptive </span>
              <span className="text-primary">=</span>
              <span className="text-foreground"> {"{"}</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">2</span>
            <span>
              <span className="text-foreground">  architect: </span>
              <span className="text-accent">"Expert_Level"</span>
              <span className="text-foreground">,</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">3</span>
            <span>
              <span className="text-foreground">  strategy: </span>
              <span className="text-accent">"No_Templates"</span>
              <span className="text-foreground">,</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">4</span>
            <span>
              <span className="text-foreground">  stack: </span>
              <span className="text-foreground">[</span>
              <span className="text-accent">"React"</span>
              <span className="text-foreground">, </span>
              <span className="text-accent">"Supabase"</span>
              <span className="text-foreground">, </span>
              <span className="text-accent">"AI"</span>
              <span className="text-foreground">],</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">5</span>
            <span>
              <span className="text-foreground">  outcome: </span>
              <span className="text-accent">"Market_Dominance"</span>
            </span>
          </div>
          <div className="flex">
            <span className="text-muted-foreground w-8 select-none">6</span>
            <span className="text-foreground">{"};"}</span>
          </div>
          <div className="flex mt-2">
            <span className="text-muted-foreground w-8 select-none">7</span>
            <span className="text-muted-foreground">// System Status: READY</span>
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

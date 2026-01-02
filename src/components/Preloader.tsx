import { useState, useEffect } from "react";

const terminalLines = [
  "> Initializing Codaptive Kernel...",
  '> Loading Design System: "Electric Night"...',
  "> Optimizing Assets...",
  "> Access Granted.",
];

const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  const [currentLine, setCurrentLine] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (currentLine >= terminalLines.length) {
      // All lines complete, start exit animation
      setTimeout(() => {
        setIsExiting(true);
        setTimeout(onComplete, 600);
      }, 400);
      return;
    }

    const line = terminalLines[currentLine];
    let charIndex = 0;

    const typeInterval = setInterval(() => {
      if (charIndex <= line.length) {
        setDisplayedText(line.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        setTimeout(() => {
          setCurrentLine((prev) => prev + 1);
          setDisplayedText("");
        }, 200);
      }
    }, 35); // Fast typing speed

    return () => clearInterval(typeInterval);
  }, [currentLine, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-slate-950 flex items-center justify-center transition-transform duration-500 ease-in-out ${
        isExiting ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="max-w-2xl w-full px-6">
        {/* Terminal window frame */}
        <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.2)]">
          {/* Terminal header */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-cyan-500/20 bg-slate-900">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <span className="text-xs text-cyan-500/70 ml-2 font-mono">
              codaptive-kernel.sh
            </span>
          </div>

          {/* Terminal content */}
          <div className="p-6 font-mono text-sm leading-relaxed min-h-[200px]">
            {/* Completed lines */}
            {terminalLines.slice(0, currentLine).map((line, index) => (
              <div
                key={index}
                className={`mb-2 ${
                  line.includes("Access Granted")
                    ? "text-green-400"
                    : "text-cyan-400"
                }`}
              >
                {line}
              </div>
            ))}

            {/* Currently typing line */}
            {currentLine < terminalLines.length && (
              <div
                className={`${
                  terminalLines[currentLine]?.includes("Access Granted")
                    ? "text-green-400"
                    : "text-cyan-400"
                }`}
              >
                {displayedText}
                <span className="inline-block w-2 h-4 bg-cyan-400 ml-1 animate-pulse" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;

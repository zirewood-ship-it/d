import { useEffect, useState } from "react";

interface TocItem {
  id: string;
  text: string;
}

const TableOfContents = ({ content }: { content: string }) => {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // 1. Parse the content string to find H2s
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, "text/html");
    const elements = doc.querySelectorAll("h2");
    
    const items: TocItem[] = Array.from(elements).map((el, index) => {
      // Create a URL-friendly ID if one doesn't exist
      const text = el.textContent || "";
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      
      // We need to actually add these IDs to the rendered content later
      // For now, we just build the list
      return { id, text };
    });

    setHeadings(items);

    // 2. Set up Intersection Observer to highlight active section
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "0px 0px -80% 0px" }
    );

    // Wait for DOM to render, then observe the actual H2s on the page
    setTimeout(() => {
      items.forEach((item) => {
        const element = document.getElementById(item.id);
        if (element) observer.observe(element);
      });
    }, 1000);

    return () => observer.disconnect();
  }, [content]);

  if (headings.length === 0) return null;

  return (
    <nav className="space-y-2">
      <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4">
        On this page
      </h3>
      <ul className="space-y-2 text-sm border-l-2 border-slate-100 dark:border-slate-800 pl-4">
        {headings.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={`block transition-colors duration-200 ${
                activeId === item.id
                  ? "text-orange-600 font-medium -ml-[18px] border-l-2 border-orange-600 pl-4"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                setActiveId(item.id);
              }}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default TableOfContents;
import { useEffect, useRef, useState } from "react";

import type {
  QuizPrintMode,
  QuizPrintOption,
} from "../../types";

import "./QuizPrintMenu.css";

type QuizPrintMenuProps = {
  label?: string;
  options: QuizPrintOption[];

  onPrint: (
    mode: QuizPrintMode,
    includeExplanations: boolean,
  ) => void;
};

export function QuizPrintMenu({
  label = "Imprimir",
  options,
  onPrint,
}: QuizPrintMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleDocumentClick);

    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="quiz-print-menu-container"
    >
      <button
        type="button"
        className="quiz-print-menu-trigger"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        {label}
        <span aria-hidden="true">▾</span>
      </button>

      {isOpen && (
        <div
          className="quiz-print-menu"
          role="menu"
        >
          {options.map((option) => (
            <button
              key={`${option.mode}-${option.includeExplanations ?? false}`}
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);

                onPrint(
                  option.mode,
                  option.includeExplanations ?? false,
                );
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { profile, sections } from "@/lib/content";
import { EASE } from "@/lib/motion";
import { ACCENTS, useFx } from "./fx-provider";

export const PALETTE_EVENT = "portfolio:palette-open";

type Action = {
  id: string;
  label: string;
  group: string;
  hint?: string;
  keywords?: string;
  run: () => void;
};

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export function CommandPalette() {
  const { accent, setAccent, burst, toast } = useFx();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery("");
    setSelected(0);
  }, []);

  const openPalette = useCallback(() => {
    setQuery("");
    setSelected(0);
    setIsOpen(true);
  }, []);

  const actions = useMemo<Action[]>(() => {
    const navigate: Action[] = sections.map((section) => ({
      id: `go-${section.id}`,
      label: section.label,
      group: "Navigate",
      hint: section.index,
      keywords: section.navLabel,
      run: () => scrollToSection(section.id),
    }));

    const links: Action[] = [
      {
        id: "copy-linkedin",
        label: "Copy LinkedIn URL",
        group: "Links",
        keywords: "contact clipboard profile",
        run: () => {
          navigator.clipboard
            .writeText(profile.linkedinUrl)
            .then(() => toast("LinkedIn URL copied to clipboard"))
            .catch(() => toast("Couldn't copy. Open it instead"));
        },
      },
      {
        id: "github",
        label: "Open GitHub",
        group: "Links",
        hint: "↗",
        run: () =>
          window.open(profile.githubUrl, "_blank", "noopener,noreferrer"),
      },
      {
        id: "linkedin",
        label: "Open LinkedIn",
        group: "Links",
        hint: "↗",
        run: () =>
          window.open(profile.linkedinUrl, "_blank", "noopener,noreferrer"),
      },
      ...(profile.cvUrl
        ? [
            {
              id: "cv",
              label: "Download CV",
              group: "Links",
              hint: "PDF",
              keywords: "resume",
              run: () =>
                window.open(profile.cvUrl, "_blank", "noopener,noreferrer"),
            } satisfies Action,
          ]
        : []),
    ];

    const accents: Action[] = ACCENTS.map((option) => ({
      id: `accent-${option.id}`,
      label: `Accent: ${option.label}`,
      group: "Theme",
      hint: option.id === accent ? "active" : undefined,
      keywords: "colour color theme",
      run: () => {
        setAccent(option.id);
        toast(`Accent set to ${option.label.toLowerCase()}`);
      },
    }));

    const fun: Action[] = [
      {
        id: "confetti",
        label: "Throw confetti",
        group: "Fun",
        keywords: "party celebrate",
        run: () => burst(),
      },
      {
        id: "konami",
        label: "There's a secret in here somewhere",
        group: "Fun",
        hint: "↑↑↓↓",
        keywords: "easter egg konami secret",
        run: () => toast("↑ ↑ ↓ ↓ ← → ← → B A"),
      },
    ];

    return [...navigate, ...links, ...accents, ...fun];
  }, [accent, burst, setAccent, toast]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((action) =>
      `${action.label} ${action.group} ${action.keywords ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [actions, query]);

  // Global shortcut. Cmd+K on macOS, Ctrl+K elsewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (isOpen) close();
        else openPalette();
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PALETTE_EVENT, openPalette);
    };
  }, [close, isOpen, openPalette]);

  // Lock the page behind the overlay and hand focus back on close.
  useEffect(() => {
    if (!isOpen) return;
    restoreTo.current = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      restoreTo.current?.focus?.();
    };
  }, [isOpen]);

  // Keep the highlighted row in view while arrowing through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${selected}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((i) =>
        results.length ? (i - 1 + results.length) % results.length : 0,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const action = results[selected];
      if (action) {
        close();
        action.run();
      }
    }
  };

  let lastGroup = "";

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            aria-label="Close command palette"
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 cursor-default bg-bg/78 backdrop-blur-[3px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: -12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="relative flex max-h-[68vh] w-full max-w-[560px] flex-col border border-outline bg-surface"
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <span
                aria-hidden="true"
                className="font-mono text-[13px] text-accent"
              >
                ›
              </span>
              <input
                ref={inputRef}
                autoFocus
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelected(0);
                }}
                placeholder="Jump to a section, copy my email, repaint the site…"
                aria-label="Search commands"
                aria-controls={listId}
                aria-expanded="true"
                role="combobox"
                className="w-full bg-transparent py-[15px] font-mono text-[13.5px] text-text outline-none placeholder:text-secondary"
              />
              <kbd className="hidden shrink-0 border border-border px-[6px] py-[3px] font-mono text-[10px] text-secondary sm:block">
                ESC
              </kbd>
            </div>

            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Commands"
              className="min-h-0 flex-1 overflow-y-auto py-2"
            >
              {results.length === 0 ? (
                <p className="px-4 py-6 text-center font-mono text-[12.5px] text-secondary">
                  Nothing matches “{query}”.
                </p>
              ) : (
                results.map((action, index) => {
                  const header =
                    action.group !== lastGroup ? action.group : null;
                  lastGroup = action.group;
                  const isSelected = index === selected;

                  return (
                    <div key={action.id}>
                      {header ? (
                        <div className="px-4 pt-3 pb-1 font-mono text-[9.5px] tracking-[0.18em] text-secondary uppercase">
                          {header}
                        </div>
                      ) : null}
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-index={index}
                        onMouseMove={() => setSelected(index)}
                        onClick={() => {
                          close();
                          action.run();
                        }}
                        className={`flex w-full items-center justify-between gap-4 px-4 py-[9px] text-left font-mono text-[13px] transition-colors duration-100 ${
                          isSelected
                            ? "bg-accent/12 text-text"
                            : "text-secondary hover:text-text"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`h-3 w-px shrink-0 ${
                              isSelected ? "bg-accent" : "bg-transparent"
                            }`}
                          />
                          <span className="truncate">{action.label}</span>
                        </span>
                        {action.hint ? (
                          <span className="shrink-0 text-[11px] text-secondary tabular-nums">
                            {action.hint}
                          </span>
                        ) : null}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border px-4 py-[10px] font-mono text-[10.5px] text-secondary">
              <span>↑↓ navigate · ↵ select</span>
              <span>{results.length} commands</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

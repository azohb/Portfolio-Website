"use client";

import { ACCENTS, useFx } from "./fx-provider";

/** Repaints the whole site by overriding the --color-accent token. */
export function AccentPicker() {
  const { accent, setAccent } = useFx();

  return (
    <div className="flex items-center gap-[10px]">
      <span className="font-mono text-[10px] tracking-[0.18em] text-secondary uppercase">
        Accent
      </span>
      <div className="flex gap-[6px]">
        {ACCENTS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setAccent(option.id)}
            aria-label={`Use the ${option.label.toLowerCase()} accent`}
            aria-pressed={accent === option.id}
            data-cursor={option.label}
            className={`size-[15px] border transition-transform duration-200 hover:scale-125 ${
              accent === option.id ? "border-text" : "border-transparent"
            }`}
            style={{ background: option.value }}
          />
        ))}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

/** A template the visitor can read and copy in one tap. */
export function CopyBlock({
  text,
  copyLabel,
  doneLabel,
}: {
  text: string;
  copyLabel: string;
  doneLabel: string;
}) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 2200);
    } catch {
      // Clipboard blocked: the text is still selectable on the page.
    }
  }

  return (
    <div className="pg-copy">
      <button className="gg-pill fill pg-copy-btn" onClick={copy} type="button">
        <span aria-live="polite">{done ? doneLabel : copyLabel}</span>
      </button>
      <div className="pg-copy-text">{text}</div>
    </div>
  );
}

import { useEffect, useState } from "react";

import { CheckIcon, CopyIcon } from "./icons";
import ui from "../styles/ui.module.css";

const COPIED_MS = 2000;

interface CopyButtonProps {
  textToCopy: string;
  /** Visible label, e.g. "Copy sentence". Shows "Copied" after copying. */
  label?: string;
  /**
   * Accessible name when the visible label alone is ambiguous, e.g. "Copy
   * passphrase". Should start with the visible label's words.
   */
  ariaLabel?: string;
  variant?: "primary" | "outline";
  disabled?: boolean;
  /** Called with true on a successful copy and false when the confirmation ends. */
  onCopiedChange?: (copied: boolean) => void;
}

/** Copies text and shows "Copied" for a moment, announced to screen readers. */
const CopyButton = ({
  textToCopy,
  label = "Copy",
  ariaLabel,
  variant = "outline",
  disabled,
  onCopiedChange,
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => {
      setCopied(false);
      onCopiedChange?.(false);
    }, COPIED_MS);
    return () => {
      clearTimeout(timeout);
    };
  }, [copied, onCopiedChange]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      onCopiedChange?.(true);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <>
      <button
        type="button"
        className={ui[variant]}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => void copy()}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? "Copied" : label}
      </button>
      <span role="status" className="visually-hidden">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </>
  );
};

export default CopyButton;

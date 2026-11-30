"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Icon from "./Icon";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  /** Accessible name when no visible title is shown. */
  label?: string;
  variant?: "default" | "wide" | "palette" | "sheet";
  footer?: ReactNode;
  children: ReactNode;
}

/** Built on the native <dialog>: focus trapping, Esc to close and inert background come from the browser. */
export default function Modal({ open, onClose, title, description, label, variant = "default", footer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cn("dialog", `dialog--${variant}`)}
      aria-labelledby={title ? `${id}-t` : undefined}
      aria-label={title ? undefined : label}
      onClose={() => open && onClose()}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="dialog__panel">
          {title && (
            <header className="dialog__head">
              <div>
                <h2 id={`${id}-t`} className="dialog__title">
                  {title}
                </h2>
                {description && <p className="dialog__desc">{description}</p>}
              </div>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
                <Icon name="x" />
              </button>
            </header>
          )}
          <div className="dialog__body">{children}</div>
          {footer && <footer className="dialog__foot">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

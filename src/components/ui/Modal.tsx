"use client";

import * as React from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  variant?: "center" | "sheet";
  className?: string;
  bodyClassName?: string;
  hideHeader?: boolean;
  closeLabel?: string;
}

const sizeClasses = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  full: "max-w-6xl",
};

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  variant = "center",
  className,
  bodyClassName,
  hideHeader = false,
  closeLabel = "Cerrar",
}: ModalProps) {
  const isSheet = variant === "sheet";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-[100] bg-forest-deep/72 backdrop-blur-[3px]" />
        <Dialog.Content
          className={cn(
            "relative z-[110] bg-warmwhite text-charcoal shadow-lift focus:outline-none",
            isSheet
              ? "sheet-content fixed inset-y-0 right-0 flex h-[100dvh] w-full max-w-[580px] flex-col border-l border-line"
              : cn(
                  "dialog-content fixed left-1/2 top-1/2 flex max-h-[90dvh] w-[calc(100vw-1.25rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[5px] border border-line",
                  sizeClasses[size],
                ),
            className,
          )}
        >
          {hideHeader && (
            <>
              <div className="sr-only">
                <Dialog.Title>{title}</Dialog.Title>
                <Dialog.Description>{description || String(title)}</Dialog.Description>
              </div>
              <Dialog.Close
                className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-forest-deep/80 text-cream shadow-soft backdrop-blur-sm transition-colors hover:bg-forest-deep"
                aria-label={closeLabel}
              >
                <X className="h-4.5 w-4.5" aria-hidden />
              </Dialog.Close>
            </>
          )}

          {!hideHeader && (
            <div
              className={cn(
                "flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-5 md:px-7 md:pb-5 md:pt-6",
                isSheet && "sticky top-0 z-10 bg-warmwhite/95 backdrop-blur-sm",
              )}
            >
              <div className="min-w-0">
                <Dialog.Title className="font-display text-[1.65rem] leading-tight text-forest md:text-[2rem]">
                  {title}
                </Dialog.Title>
                {description ? (
                  <Dialog.Description className="mt-1.5 text-sm leading-relaxed text-muted">
                    {description}
                  </Dialog.Description>
                ) : (
                  <Dialog.Description className="sr-only">{title}</Dialog.Description>
                )}
              </div>
              <Dialog.Close
                className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-forest/70 transition-colors hover:bg-forest/8 hover:text-forest"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" aria-hidden />
              </Dialog.Close>
            </div>
          )}

          <div className={cn("min-h-0 flex-1 overflow-y-auto", bodyClassName)}>{children}</div>

          {footer && (
            <div
              className={cn(
                "flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line bg-warmwhite px-5 py-4 md:px-7",
                isSheet && "sticky bottom-0 z-10",
              )}
            >
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced as reducedTransition, spring } from "@/lib/motion";

export type DialogVariant = "center" | "sheet" | "drawer";
export type DialogSize = "sm" | "md" | "lg" | "xl" | "full";

const OpenContext = React.createContext(false);

/** Root. Controlled (`open` + `onOpenChange`) or uncontrolled (`defaultOpen`). */
export function Dialog({ open: openProp, defaultOpen = false, onOpenChange, children, ...props }: DialogPrimitive.DialogProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  return (
    <DialogPrimitive.Root
      {...props}
      open={open}
      onOpenChange={(o) => {
        setInner(o);
        onOpenChange?.(o);
      }}
    >
      <OpenContext.Provider value={open}>{children}</OpenContext.Provider>
    </DialogPrimitive.Root>
  );
}

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

const sizeMax = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-lg", xl: "max-w-xl", full: "max-w-none" } as const;

function useBelowSm() {
  const [below, setBelow] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 39.99rem)");
    const update = () => setBelow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return below;
}

export interface DialogContentProps
  extends Omit<React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>, "asChild" | "forceMount"> {
  /** `sheet` slides from the inline-end edge; `drawer` rises from the bottom. Below `sm`, `center` becomes a bottom drawer. @default "center" */
  variant?: DialogVariant;
  /** Max width (`sm` 24rem … `xl` 36rem). `full` fills the viewport. @default "md" */
  size?: DialogSize;
  /** Show the close button. @default true */
  showClose?: boolean;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { variant = "center", size = "md", showClose = true, className, children, ...props },
  ref,
) {
  const open = React.useContext(OpenContext);
  const reduce = useReducedMotion();
  const below = useBelowSm();
  const kind: DialogVariant = variant === "center" && below ? "drawer" : variant;
  const full = size === "full";
  const rtl = typeof document !== "undefined" && document.dir === "rtl";

  const enter = reduce ? reducedTransition : kind === "center" ? spring.snappy : spring.gentle;
  const exitT = reduce ? reducedTransition : { duration: duration.fast, ease: ease.exit };
  const hidden =
    reduce ? { opacity: 0 }
    : kind === "center" ? { opacity: 0, scale: 0.96 }
    : kind === "sheet" ? { opacity: 1, x: rtl ? "-100%" : "100%" }
    : { opacity: 1, y: "100%" };
  const shown = { opacity: 1, scale: 1, x: 0, y: 0 };

  const place = full
    ? "inset-0 h-dvh w-full rounded-none"
    : kind === "center"
      ? cn("inset-0 m-auto h-fit max-h-[85dvh] w-[calc(100%-2rem)] rounded-[var(--radius)] border", sizeMax[size])
      : kind === "sheet"
        ? cn("inset-y-0 end-0 h-dvh w-full border-s", sizeMax[size])
        : cn("inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full rounded-t-[var(--radius)] border-t", sizeMax[size]);

  return (
    <AnimatePresence>
      {open && (
        <DialogPrimitive.Portal forceMount>
          <DialogPrimitive.Overlay asChild forceMount>
            <motion.div
              className="fixed inset-0 z-50 bg-foreground/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: reduce ? reducedTransition.duration : duration.base, ease: ease.enter } }}
              exit={{ opacity: 0, transition: exitT }}
            />
          </DialogPrimitive.Overlay>
          <DialogPrimitive.Content asChild forceMount ref={ref} {...props}>
            <motion.div
              data-variant={kind}
              className={cn(
                "fixed z-50 flex flex-col overflow-hidden border-border bg-card text-card-foreground shadow-xl shadow-foreground/10 focus-visible:outline-none",
                place,
                className,
              )}
              initial={hidden}
              animate={{ ...shown, transition: enter }}
              exit={{ ...hidden, transition: exitT }}
            >
              {kind === "drawer" && !full && <span className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border" aria-hidden="true" />}
              {children}
              {showClose && (
                <DialogPrimitive.Close
                  aria-label="Close"
                  className="absolute end-3 top-3 inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                    <path d="m4 4 8 8M12 4l-8 8" />
                  </svg>
                </DialogPrimitive.Close>
              )}
            </motion.div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  );
});

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 px-5 pe-12 pt-5 text-start", className)} {...props} />;
}

export function DialogBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4 text-sm", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end", className)} {...props} />;
}

export const DialogTitle = React.forwardRef<HTMLHeadingElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>>(
  function DialogTitle({ className, ...props }, ref) {
    return <DialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold tracking-tight", className)} {...props} />;
  },
);

export const DialogDescription = React.forwardRef<HTMLParagraphElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>>(
  function DialogDescription({ className, ...props }, ref) {
    return <DialogPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />;
  },
);

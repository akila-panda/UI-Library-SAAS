"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

type Status = "uploading" | "done" | "error";

interface Item {
  id: string;
  file: File;
  progress: number;
  status: Status;
  preview?: string;
  /** Position inside the batch it arrived with, used for the entrance stagger. */
  order: number;
}

export interface FileUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children" | "defaultValue"> {
  /** Allowed types, same syntax as `<input accept>`: ".pdf,image/*". Avatar defaults to "image/*". */
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files in the list at once. */
  maxFiles?: number;
  /** Allow several files. Ignored by `avatar`. @default true */
  multiple?: boolean;
  /**
   * Upload handler. Report progress with `onProgress(file, 0–100)`; resolve when every file is stored, reject to mark the batch failed.
   * Without it, files are only collected and shown as ready.
   */
  onUpload?: (files: File[], onProgress: (file: File, percent: number) => void) => Promise<void>;
  /** Layout. @default "dropzone" */
  variant?: "dropzone" | "button" | "avatar";
  /** Main text of the control. */
  label?: React.ReactNode;
  /** Helper text under the control. Defaults to a summary of the limits. */
  hint?: React.ReactNode;
  /** Disable picking and dropping. @default false */
  disabled?: boolean;
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean)
    .some((r) => (r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r));
}

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke} className="size-[22px]">
    <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />
  </svg>
);
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke} className="size-[22px]">
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM12 16a3.25 3.25 0 1 0 0-6.5A3.25 3.25 0 0 0 12 16z" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 16 16" {...stroke} strokeWidth={2.2} className="size-3">
    <path d="m3 8.5 3.2 3.2L13 4.5" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 16 16" {...stroke} strokeWidth={1.75} className="size-3.5">
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
);

/** Uploader with dropzone, button and avatar layouts, validation, per-file progress and a success check. */
export function FileUpload({
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  onUpload,
  variant = "dropzone",
  label,
  hint,
  disabled = false,
  className,
  ...props
}: FileUploadProps) {
  const reducedMotion = useReducedMotion();
  const avatar = variant === "avatar";
  const many = multiple && !avatar;
  const rules = accept ?? (avatar ? "image/*" : undefined);
  const uid = React.useId();

  const [items, setItems] = React.useState<Item[]>([]);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [notice, setNotice] = React.useState("");
  const [over, setOver] = React.useState(false);
  /** While dragging: does the dragged payload match `accept`? (types only; names are hidden until drop) */
  const [reject, setReject] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const depth = React.useRef(0);
  const live = React.useRef<Item[]>([]);
  live.current = items;

  React.useEffect(
    () => () => live.current.forEach((i) => i.preview && URL.revokeObjectURL(i.preview)),
    [],
  );

  const patch = (file: File, change: Partial<Item>) =>
    setItems((list) => list.map((i) => (i.file === file ? { ...i, ...change } : i)));

  const add = (incoming: FileList | File[] | null) => {
    if (!incoming || disabled) return;
    const problems: string[] = [];
    let good = [...incoming].filter((f) => {
      if (!accepts(f, rules)) return problems.push(`${f.name}: this file type is not allowed.`), false;
      if (maxSize && f.size > maxSize) return problems.push(`${f.name} is larger than ${formatBytes(maxSize)}.`), false;
      return true;
    });
    if (!many) good = good.slice(0, 1);
    else if (maxFiles) {
      const room = Math.max(0, maxFiles - items.length);
      if (good.length > room) problems.push(`Only ${maxFiles} file${maxFiles === 1 ? "" : "s"} allowed.`);
      good = good.slice(0, room);
    }
    setErrors(problems);
    if (!good.length) return;

    const next: Item[] = good.map((file, order) => ({
      id: `${uid}-${file.name}-${file.size}-${performance.now()}-${order}`,
      file,
      order,
      progress: 0,
      status: "uploading",
      preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    }));
    if (!many) live.current.forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
    setItems((list) => (many ? [...list, ...next] : next));

    if (!onUpload) {
      setItems((list) => list.map((i) => (next.some((n) => n.id === i.id) ? { ...i, progress: 100, status: "done" } : i)));
      return;
    }
    onUpload(good, (file, percent) => patch(file, { progress: Math.max(0, Math.min(100, percent)) })).then(
      () => {
        good.forEach((f) => patch(f, { progress: 100, status: "done" }));
        setNotice(good.length === 1 ? `${good[0].name} uploaded` : `${good.length} files uploaded`);
      },
      () => {
        good.forEach((f) => patch(f, { status: "error" }));
        setErrors([`Upload failed for ${good.length === 1 ? good[0].name : `${good.length} files`}.`]);
      },
    );
  };

  const retry = (item: Item) => {
    if (!onUpload) return;
    patch(item.file, { status: "uploading", progress: 0 });
    setErrors([]);
    onUpload([item.file], (file, percent) => patch(file, { progress: Math.max(0, Math.min(100, percent)) })).then(
      () => (patch(item.file, { progress: 100, status: "done" }), setNotice(`${item.file.name} uploaded`)),
      () => (patch(item.file, { status: "error" }), setErrors([`Upload failed for ${item.file.name}.`])),
    );
  };

  // Paste files (screenshots, copied images) while the uploader or its button has focus.
  const onPaste = (e: React.ClipboardEvent) => {
    const files = [...e.clipboardData.files];
    if (!files.length) return;
    e.preventDefault();
    add(files);
  };

  const remove = (item: Item) => {
    if (item.preview) URL.revokeObjectURL(item.preview);
    setItems((list) => list.filter((i) => i !== item));
  };

  const drag = {
    onDragEnter: (e: React.DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      depth.current += 1;
      setOver(true);
      const kinds = [...e.dataTransfer.items].filter((it) => it.kind === "file");
      setReject(
        (!many && kinds.length > 1) ||
          // Extension rules (".pdf") can't be checked until drop, so only MIME rules can reject early.
          (!!rules && !rules.includes(".") && kinds.some((it) => it.type && !accepts({ type: it.type, name: "" } as File, rules))),
      );
    },
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDragLeave: () => {
      depth.current = Math.max(0, depth.current - 1);
      if (!depth.current) (setOver(false), setReject(false));
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current = 0;
      setOver(false);
      setReject(false);
      add(e.dataTransfer.files);
    },
  };

  const limits = [rules && `Accepts ${rules.replace(/,/g, ", ")}`, maxSize && `up to ${formatBytes(maxSize)}`, many && maxFiles && `max ${maxFiles} files`]
    .filter(Boolean)
    .join(" · ");
  const hintId = `${uid}-hint`;
  const hintText = hint ?? limits;
  const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  const reveal = (order: number) =>
    reducedMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: reduced }, transition: reduced }
      : {
          initial: { opacity: 0, y: distance.reveal },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.exit } },
          transition: { ...spring.gentle, delay: Math.min(order, stagger.maxItems) * stagger.base },
        };

  const picker = (
    <input
      ref={input}
      type="file"
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      accept={rules}
      multiple={many}
      disabled={disabled}
      onChange={(e) => {
        add(e.target.files);
        e.target.value = "";
      }}
    />
  );
  const open = () => input.current?.click();
  const status = (
    <>
      <div role="alert" className="text-sm text-destructive empty:hidden">
        {errors.map((m) => (
          <p key={m} className="mt-2">{m}</p>
        ))}
      </div>
      <p role="status" className="sr-only">{notice}</p>
    </>
  );

  if (avatar) {
    const item = items[0];
    return (
      <div className={cn("inline-flex flex-col items-center gap-1", className)} {...props}>
        {picker}
        <button
          type="button"
          disabled={disabled}
          aria-label={typeof label === "string" ? label : "Upload photo"}
          aria-describedby={hintId}
          onClick={open}
          {...drag}
          className={cn(
            "relative grid size-24 place-items-center overflow-hidden rounded-full border border-dashed bg-muted text-muted-foreground transition-colors duration-(--duration-fast) hover:border-ring disabled:pointer-events-none disabled:opacity-50",
            over ? "border-ring" : "border-border",
            focusRing,
          )}
        >
          {item?.preview ? <img src={item.preview} alt="" className="absolute inset-0 size-full object-cover" /> : <CameraIcon />}
          {item?.status === "uploading" && (
            <span className="absolute inset-0 grid place-items-center bg-background/70 text-xs font-medium tabular-nums text-foreground">
              {Math.round(item.progress)}%
            </span>
          )}
        </button>
        <span className="text-sm font-medium">{label ?? "Upload photo"}</span>
        <span id={hintId} className="text-xs text-muted-foreground">{hintText || "PNG or JPG"}</span>
        {item?.status === "done" && (
          <motion.span
            {...(reducedMotion ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: reduced } : { initial: { scale: 0 }, animate: { scale: 1 }, transition: spring.playful })}
            className="inline-flex items-center gap-1 text-xs text-primary"
          >
            <span className="grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"><CheckIcon /></span>
            Photo updated
          </motion.span>
        )}
        {status}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      {picker}
      {variant === "button" ? (
        <>
          <button
            type="button"
            disabled={disabled}
            aria-describedby={hintId}
            onClick={open}
            className={cn("inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-background px-4 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-muted disabled:pointer-events-none disabled:opacity-50", focusRing)}
          >
            <UploadIcon />
            {label ?? (many ? "Choose files" : "Choose file")}
          </button>
          <p id={hintId} className="mt-1.5 text-xs text-muted-foreground">{hintText}</p>
        </>
      ) : (
        <div className="relative" {...drag} onPaste={onPaste}>
          <AnimatePresence>
            {over && (
              <motion.span
                aria-hidden="true"
                className={cn("pointer-events-none absolute -inset-1 rounded-[calc(var(--radius)+0.25rem)] blur-md", reject ? "bg-destructive/25" : "bg-ring/25")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduced}
              />
            )}
          </AnimatePresence>
          <button
            type="button"
            disabled={disabled}
            aria-describedby={hintId}
            onClick={open}
            className={cn(
              "relative flex w-full flex-col items-center gap-2 rounded-[var(--radius)] border border-dashed bg-card px-6 py-9 text-center transition-[border-color,transform] duration-(--duration-fast) hover:border-ring disabled:pointer-events-none disabled:opacity-50",
              over ? (reject ? "border-destructive" : "scale-[1.01] border-ring motion-reduce:scale-100") : "border-border",
              focusRing,
            )}
          >
            <motion.span
              className={cn("grid size-11 place-items-center rounded-full bg-muted text-muted-foreground", over && !reject && "text-ring", reject && "text-destructive")}
              animate={over && !reducedMotion ? (reject ? { x: [0, -3, 3, 0] } : { y: -4 }) : { y: 0, x: 0 }}
              transition={reject ? { duration: duration.base } : spring.snappy}
            >
              <UploadIcon />
            </motion.span>
            <span className="text-sm font-medium" aria-live="polite">
              {over ? (reject ? "Some of these files can't be added" : "Release to add") : label ?? (
                <>
                  Drop, paste or <span className="text-ring underline underline-offset-2">browse</span>
                </>
              )}
            </span>
            <span id={hintId} className="text-xs text-muted-foreground">{hintText}</span>
          </button>
        </div>
      )}

      {status}

      <ul aria-label="Files" className="mt-3 flex list-none flex-col gap-2 p-0 empty:hidden">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout={!reducedMotion}
              {...reveal(item.order)}
              className={cn("flex items-center gap-3 rounded-[var(--radius)] border bg-card p-2.5", item.status === "error" ? "border-destructive/50" : "border-border")}
            >
              <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-[10px] font-semibold uppercase text-muted-foreground">
                {item.preview ? <img src={item.preview} alt="" className="size-full object-cover" /> : item.file.name.split(".").pop()?.slice(0, 4)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 text-sm font-medium">
                  <span className="truncate">{item.file.name}</span>
                  <small className="shrink-0 text-xs font-normal tabular-nums text-muted-foreground">{formatBytes(item.file.size)}</small>
                </div>
                <div
                  role="progressbar"
                  aria-label={`Uploading ${item.file.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(item.progress)}
                  className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted"
                >
                  <motion.div
                    className={cn("h-full origin-left rounded-full rtl:origin-right", item.status === "error" ? "bg-destructive" : "bg-primary")}
                    initial={false}
                    animate={{ scaleX: item.progress / 100 }}
                    transition={reducedMotion ? reduced : spring.snappy}
                  />
                </div>
              </div>
              {item.status === "done" && (
                <motion.span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                  {...(reducedMotion ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: reduced } : { initial: { scale: 0 }, animate: { scale: 1 }, transition: spring.playful })}
                >
                  <CheckIcon />
                </motion.span>
              )}
              {item.status === "error" && onUpload && (
                <button
                  type="button"
                  onClick={() => retry(item)}
                  className={cn("h-8 shrink-0 rounded-lg px-2.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10", focusRing)}
                >
                  Retry
                </button>
              )}
              <button
                type="button"
                aria-label={`Remove ${item.file.name}`}
                onClick={() => remove(item)}
                className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground", focusRing)}
              >
                <CloseIcon />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

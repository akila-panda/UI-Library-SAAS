"use client";

import * as React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring, stagger } from "@/lib/motion";

export interface ProductImage {
  src: string;
  alt: string;
  /** Selecting this option value (e.g. a colour) jumps to this image. */
  optionValue?: string;
}

export interface ProductOptionValue {
  value: string;
  label: string;
  /** CSS colour for `swatch` options. */
  color?: string;
  disabled?: boolean;
}

export interface ProductOption {
  id: string;
  label: string;
  /** `swatch` shows colour dots, `size` shows text chips. */
  kind?: "swatch" | "size";
  values: ProductOptionValue[];
}

export interface ProductDetailSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface ProductSelection {
  quantity: number;
  options: Record<string, string>;
}

export interface ProductDetailLabels {
  gallery: string;
  imageOf: (n: number, total: number) => string;
  previous: string;
  next: string;
  viewImage: (n: number, alt: string) => string;
  wasPrice: string;
  rating: (value: number, count: number) => string;
  reviews: (count: number) => string;
  selected: string;
  soldOutValue: string;
  quantity: string;
  decrease: string;
  increase: string;
  addToCart: string;
  adding: string;
  added: string;
  soldOut: string;
  lowStock: (n: number) => string;
  inStock: string;
  addToWishlist: string;
  removeFromWishlist: string;
  genericError: string;
  breadcrumb: string;
}

export const defaultProductLabels: ProductDetailLabels = {
  gallery: "Product images",
  imageOf: (n, t) => `Image ${n} of ${t}`,
  previous: "Previous image",
  next: "Next image",
  viewImage: (n, alt) => `Show image ${n}: ${alt}`,
  wasPrice: "Was",
  rating: (v, c) => `Rated ${v} out of 5 from ${c} reviews`,
  reviews: (c) => (c === 1 ? "1 review" : `${c.toLocaleString()} reviews`),
  selected: "selected",
  soldOutValue: "sold out",
  quantity: "Quantity",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
  addToCart: "Add to cart",
  adding: "Adding…",
  added: "Added to cart",
  soldOut: "Sold out",
  lowStock: (n) => `Only ${n} left`,
  inStock: "In stock",
  addToWishlist: "Add to wishlist",
  removeFromWishlist: "Remove from wishlist",
  genericError: "Couldn’t add to cart. Try again.",
  breadcrumb: "Breadcrumb",
};

export interface ProductDetailProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  name: string;
  /** Pre-formatted price. */
  price: string;
  /** Pre-formatted original price, shown struck through. */
  compareAt?: string;
  badge?: string;
  rating?: { value: number; count: number };
  onReviewsClick?: () => void;
  description?: React.ReactNode;
  highlights?: string[];
  images: ProductImage[];
  options?: ProductOption[];
  /** Units available. `0` disables purchase; low numbers show a hint. */
  stock?: number;
  /** Highest quantity per order. Defaults to `stock` or 10. */
  maxQuantity?: number;
  /** Stock below or equal to this shows "Only n left". */
  lowStockAt?: number;
  /** Accordion sections (details, shipping, returns…). */
  sections?: ProductDetailSection[];
  /** Section id open on first render. */
  defaultSection?: string;
  breadcrumbs?: { label: string; href?: string }[];
  /** Throw to show an error under the button. */
  onAddToCart?: (selection: ProductSelection) => void | Promise<void>;
  wishlisted?: boolean;
  onWishlistChange?: (on: boolean) => void;
  /** Content under the button (delivery estimate, guarantees). */
  note?: React.ReactNode;
  labels?: Partial<ProductDetailLabels>;
}

const STAR = "M10 2l2.4 5 5.4.7-4 3.8 1 5.4L10 14.2 5.2 17l1-5.4-4-3.8 5.4-.7z";
const Star = ({ fill }: { fill: number }) => {
  const id = React.useId();
  return (
    <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
      <defs>
        <clipPath id={id}>
          <rect width={20 * fill} height="20" />
        </clipPath>
      </defs>
      <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" className="text-muted-foreground" />
      <path d={STAR} fill="currentColor" clipPath={`url(#${id})`} className="text-chart-4" />
    </svg>
  );
};

const Chevron = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ease-(--ease-standard) group-data-[state=open]:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m7 9 5 5 5-5" />
  </svg>
);

const iconProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, className: "size-4" } as const;

function Gallery({ images, index, setIndex, labels, reduced }: { images: ProductImage[]; index: number; setIndex: (i: number) => void; labels: ProductDetailLabels; reduced: boolean | null }) {
  const [zoom, setZoom] = React.useState(false);
  const [origin, setOrigin] = React.useState("50% 50%");
  const [fine, setFine] = React.useState(false);
  React.useEffect(() => setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches), []);
  const img = images[index];
  const go = (d: number) => setIndex((index + d + images.length) % images.length);
  const canZoom = fine && !reduced;

  return (
    <div role="group" aria-roledescription="carousel" aria-label={labels.gallery} className="grid gap-4">
      <div
        className="group/img relative aspect-square overflow-hidden rounded-[var(--radius)] border border-border bg-muted"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerEnter={() => canZoom && setZoom(true)}
        onPointerLeave={() => setZoom(false)}
        onPointerMove={(e) => {
          if (!canZoom) return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={img.src}
            src={img.src}
            alt={img.alt}
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, scale: zoom ? 2 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: duration.base, ease: ease.standard }, scale: spring.snappy }}
            style={{ transformOrigin: origin }}
            className="absolute inset-0 size-full object-cover"
          />
        </AnimatePresence>
        {images.length > 1 && (
          <>
            {(["previous", "next"] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir === "previous" ? labels.previous : labels.next}
                onClick={() => go(dir === "previous" ? -1 : 1)}
                className={cn(
                  "absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/85 text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-(--duration-fast) hover:bg-background focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring group-hover/img:opacity-100 [@media(hover:none)]:opacity-100",
                  dir === "previous" ? "start-3" : "end-3",
                )}
              >
                <svg {...iconProps} className={cn("size-4", dir === "previous" ? "rtl:rotate-180" : "rotate-180 rtl:rotate-0")}>
                  <path d="m15 6-6 6 6 6" />
                </svg>
              </button>
            ))}
          </>
        )}
        <p role="status" className="sr-only">
          {labels.imageOf(index + 1, images.length)}
        </p>
      </div>

      {images.length > 1 && (
        <ul className="m-0 grid list-none grid-cols-4 gap-3 p-0 sm:grid-cols-5">
          {images.map((im, i) => (
            <li key={im.src}>
              <button
                type="button"
                aria-label={labels.viewImage(i + 1, im.alt)}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-[var(--radius)] border bg-muted transition-[border-color,opacity] duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  i === index ? "border-primary" : "border-border opacity-70 hover:opacity-100",
                )}
              >
                <img src={im.src} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OptionGroup({ option, value, onChange, labels }: { option: ProductOption; value: string; onChange: (v: string) => void; labels: ProductDetailLabels }) {
  const id = React.useId();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = option.values.map((v, i) => (v.disabled ? -1 : i)).filter((i) => i >= 0);
  const current = option.values.find((v) => v.value === value);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const pos = enabled.indexOf(i);
    const next = enabled[(pos + step + enabled.length) % enabled.length];
    onChange(option.values[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-labelledby={id} className="grid gap-2">
      <p id={id} className="text-sm font-medium text-foreground">
        {option.label}
        {current && <span className="ms-2 font-normal text-muted-foreground">{current.label}</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {option.values.map((v, i) => {
          const on = v.value === value;
          return (
            <button
              key={v.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={v.disabled || undefined}
              aria-label={v.disabled ? `${v.label} (${labels.soldOutValue})` : v.label}
              tabIndex={on ? 0 : -1}
              onClick={() => !v.disabled && onChange(v.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "relative transition-[border-color,box-shadow] duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                option.kind === "swatch"
                  ? "size-9 rounded-full border border-border p-0.5"
                  : "h-9 min-w-11 rounded-[var(--radius)] border border-border bg-background px-3 text-sm font-medium text-foreground",
                on && (option.kind === "swatch" ? "border-primary ring-2 ring-primary/30" : "border-primary bg-primary text-primary-foreground"),
                v.disabled && "cursor-not-allowed opacity-40",
              )}
            >
              {option.kind === "swatch" ? <span aria-hidden className="block size-full rounded-full border border-border/50" style={{ background: v.color }} /> : v.label}
              {v.disabled && <span aria-hidden className="pointer-events-none absolute inset-x-1 top-1/2 h-px -rotate-12 bg-foreground/60" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProductDetail({
  name,
  price,
  compareAt,
  badge,
  rating,
  onReviewsClick,
  description,
  highlights,
  images,
  options = [],
  stock,
  maxQuantity,
  lowStockAt = 5,
  sections = [],
  defaultSection,
  breadcrumbs,
  onAddToCart,
  wishlisted,
  onWishlistChange,
  note,
  labels: labelProp,
  className,
  ...props
}: ProductDetailProps) {
  const labels = { ...defaultProductLabels, ...labelProp };
  const reduced = useReducedMotion();
  const uid = React.useId();
  const [selected, setSelected] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(options.map((o) => [o.id, (o.values.find((v) => !v.disabled) ?? o.values[0])?.value ?? ""])),
  );
  const [index, setIndex] = React.useState(0);
  const [qty, setQty] = React.useState(1);
  const [state, setState] = React.useState<"idle" | "pending" | "added">("idle");
  const [error, setError] = React.useState("");
  const [wish, setWish] = React.useState(!!wishlisted);
  const [openSection, setOpenSection] = React.useState<string>(defaultSection ?? "");
  const ctaRef = React.useRef<HTMLDivElement>(null);
  const [ctaVisible, setCtaVisible] = React.useState(true);

  const soldOut = stock === 0;
  const max = Math.max(1, Math.min(maxQuantity ?? stock ?? 10, stock ?? Infinity));
  const low = stock !== undefined && stock > 0 && stock <= lowStockAt;

  React.useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCtaVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (state !== "added") return;
    const t = window.setTimeout(() => setState("idle"), 2400);
    return () => window.clearTimeout(t);
  }, [state]);

  const choose = (optionId: string, v: string) => {
    setSelected((s) => ({ ...s, [optionId]: v }));
    const at = images.findIndex((im) => im.optionValue === v);
    if (at >= 0) setIndex(at);
  };

  const add = async () => {
    if (soldOut || state === "pending") return;
    setError("");
    setState("pending");
    try {
      await onAddToCart?.({ quantity: qty, options: selected });
      setState("added");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : labels.genericError);
      setState("idle");
    }
  };

  const enter = (i: number) =>
    reduced
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: duration.fast, ease: ease.standard } }
      : { initial: { opacity: 0, y: distance.reveal }, animate: { opacity: 1, y: 0 }, transition: { duration: duration.slow, ease: ease.enter, delay: Math.min(i, stagger.maxItems) * stagger.base } };

  const buttonLabel = soldOut ? labels.soldOut : state === "pending" ? labels.adding : state === "added" ? labels.added : labels.addToCart;
  const cartButton = (full: boolean) => (
    <button
      type="button"
      onClick={add}
      disabled={soldOut || state === "pending"}
      aria-busy={state === "pending"}
      className={cn(
        "inline-flex h-12 items-center justify-center rounded-[var(--radius)] bg-primary px-6 text-base font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60",
        full ? "w-full" : "flex-1",
      )}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span key={buttonLabel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duration.fast, ease: ease.standard }}>
          {buttonLabel}
        </motion.span>
      </AnimatePresence>
    </button>
  );

  return (
    <section data-slot="product-detail" aria-labelledby={`${uid}-name`} className={cn("mx-auto w-full max-w-6xl px-6 py-8 sm:py-12", className)} {...props}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label={labels.breadcrumb} className="mb-6">
          <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-sm text-muted-foreground">
            {breadcrumbs.map((b, i) => (
              <li key={b.label} className="flex items-center gap-2">
                {b.href && i < breadcrumbs.length - 1 ? (
                  <a href={b.href} className="rounded-sm hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    {b.label}
                  </a>
                ) : (
                  <span aria-current={i === breadcrumbs.length - 1 ? "page" : undefined} className={i === breadcrumbs.length - 1 ? "text-foreground" : undefined}>
                    {b.label}
                  </span>
                )}
                {i < breadcrumbs.length - 1 && <span aria-hidden>/</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <Gallery images={images} index={index} setIndex={setIndex} labels={labels} reduced={reduced} />

        <div className="grid content-start gap-6">
          <motion.div {...enter(0)} className="grid gap-3">
            {badge && <span className="w-fit rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{badge}</span>}
            <h1 id={`${uid}-name`} className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {name}
            </h1>
            <div className="flex flex-wrap items-baseline gap-3">
              <p className="m-0 text-2xl font-semibold tabular-nums text-foreground">{price}</p>
              {compareAt && (
                <p className="m-0 text-base tabular-nums text-muted-foreground line-through">
                  <span className="sr-only">{labels.wasPrice} </span>
                  {compareAt}
                </p>
              )}
            </div>
            {rating && (
              <div className="flex items-center gap-2 text-sm">
                <span role="img" aria-label={labels.rating(rating.value, rating.count)} className="flex">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} fill={Math.min(Math.max(rating.value - i, 0), 1)} />
                  ))}
                </span>
                {onReviewsClick ? (
                  <button type="button" onClick={onReviewsClick} className="rounded-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    {labels.reviews(rating.count)}
                  </button>
                ) : (
                  <span className="text-muted-foreground">{labels.reviews(rating.count)}</span>
                )}
              </div>
            )}
          </motion.div>

          {(description || (highlights && highlights.length > 0)) && (
            <motion.div {...enter(1)} className="grid gap-3 text-sm leading-relaxed text-muted-foreground">
              {description && <div>{description}</div>}
              {highlights && highlights.length > 0 && (
                <ul className="m-0 grid list-none gap-2 p-0">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-2">
                      <svg {...iconProps} className="mt-0.5 size-4 shrink-0 text-primary">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}

          {options.length > 0 && (
            <motion.div {...enter(2)} className="grid gap-5">
              {options.map((o) => (
                <OptionGroup key={o.id} option={o} value={selected[o.id]} onChange={(v) => choose(o.id, v)} labels={labels} />
              ))}
            </motion.div>
          )}

          <motion.div {...enter(3)} className="grid gap-3">
            <p className={cn("text-sm", soldOut ? "font-medium text-destructive" : low ? "font-medium text-foreground" : "text-muted-foreground")}>
              {soldOut ? labels.soldOut : low ? labels.lowStock(stock!) : stock !== undefined ? labels.inStock : ""}
            </p>
            <div ref={ctaRef} className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label={labels.quantity} className="inline-flex h-12 items-center rounded-[var(--radius)] border border-input">
                <button type="button" aria-label={labels.decrease} disabled={soldOut || qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-full w-10 place-items-center rounded-s-[var(--radius)] text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-40">
                  <svg {...iconProps}>
                    <path d="M5 12h14" />
                  </svg>
                </button>
                <output aria-live="polite" aria-label={labels.quantity} className="grid w-10 place-items-center text-sm font-medium tabular-nums">
                  {qty}
                </output>
                <button type="button" aria-label={labels.increase} disabled={soldOut || qty >= max} onClick={() => setQty((q) => Math.min(max, q + 1))} className="grid h-full w-10 place-items-center rounded-e-[var(--radius)] text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-40">
                  <svg {...iconProps}>
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </div>
              {cartButton(false)}
              {onWishlistChange && (
                <button
                  type="button"
                  aria-pressed={wish}
                  aria-label={wish ? labels.removeFromWishlist : labels.addToWishlist}
                  onClick={() => {
                    setWish(!wish);
                    onWishlistChange(!wish);
                  }}
                  className="grid size-12 place-items-center rounded-[var(--radius)] border border-input text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <svg viewBox="0 0 24 24" className={cn("size-5", wish && "text-destructive")} fill={wish ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
                    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
                  </svg>
                </button>
              )}
            </div>
            {/* Reserved line: errors and the "added" message never shift the layout. */}
            <p role={error ? "alert" : "status"} className={cn("min-h-5 text-sm leading-5", error ? "text-destructive" : "text-muted-foreground")}>
              {error || (state === "added" ? labels.added : "")}
            </p>
            {note && <div className="text-sm text-muted-foreground">{note}</div>}
          </motion.div>

          {sections.length > 0 && (
            <motion.div {...enter(4)}>
              <Accordion.Root type="single" collapsible value={openSection} onValueChange={setOpenSection} className="divide-y divide-border border-y border-border">
                {sections.map((s) => (
                  <Accordion.Item key={s.id} value={s.id}>
                    <Accordion.Header className="m-0">
                      <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-start text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                        {s.title}
                        <Chevron />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>
                      {/* Height changes instantly; the content is revealed with clip-path + opacity. */}
                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                        animate={reduced ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                        transition={{ duration: reduced ? duration.fast : duration.base, ease: ease.enter }}
                        className="pb-4 text-sm leading-relaxed text-muted-foreground"
                      >
                        {s.content}
                      </motion.div>
                    </Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            </motion.div>
          )}
        </div>
      </div>

      {/* Small screens: a bar with price and the button appears once the main button scrolls out of view. */}
      <motion.div
        aria-hidden={ctaVisible}
        inert={ctaVisible}
        initial={false}
        animate={reduced ? { opacity: ctaVisible ? 0 : 1 } : { y: ctaVisible ? "100%" : "0%", opacity: 1 }}
        transition={reduced ? { duration: duration.fast, ease: ease.standard } : spring.snappy}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur-sm md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-3">
          <p className="m-0 min-w-0 flex-1 truncate text-sm">
            <span className="block truncate font-medium text-foreground">{name}</span>
            <span className="tabular-nums text-muted-foreground">{price}</span>
          </p>
          <div className="w-44">{cartButton(true)}</div>
        </div>
      </motion.div>
    </section>
  );
}

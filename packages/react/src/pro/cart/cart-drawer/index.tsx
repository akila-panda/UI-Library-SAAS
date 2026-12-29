"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring } from "@/lib/motion";

export interface CartItem {
  id: string;
  name: string;
  /** Unit price in major currency units (for example 19.99). */
  price: number;
  quantity: number;
  variant?: string;
  image?: { src: string; alt?: string };
  /** @default 99 */
  maxQuantity?: number;
}

export interface DeliveryOption {
  id: string;
  label: string;
  description?: string;
  price: number;
  /** Shipping is free when the subtotal after discount reaches this amount. */
  freeOver?: number;
}

export interface Discount {
  label: string;
  /** Percent off the subtotal. */
  percent?: number;
  /** Fixed amount off. */
  amount?: number;
}

export interface CheckoutValues {
  email: string;
  name: string;
  address: string;
  city: string;
  postal: string;
  country: string;
  delivery: string;
}

export interface CartLabels {
  title: (count: number) => string;
  checkoutTitle: string;
  doneTitle: string;
  doneText: (email: string) => string;
  empty: string;
  continueShopping: string;
  close: string;
  remove: (name: string) => string;
  removeShort: string;
  decrease: (name: string) => string;
  increase: (name: string) => string;
  quantity: (name: string, quantity: number) => string;
  removed: (name: string) => string;
  undo: string;
  subtotal: string;
  discount: string;
  shipping: string;
  free: string;
  total: string;
  shippingNote: string;
  freeShipping: (remaining: string) => string;
  freeShippingDone: string;
  promoLabel: string;
  promoApply: string;
  promoRemove: string;
  promoApplied: (label: string) => string;
  promoInvalid: string;
  checkout: string;
  back: string;
  contact: string;
  delivery: string;
  payment: string;
  email: string;
  name: string;
  address: string;
  city: string;
  postal: string;
  country: string;
  required: string;
  emailInvalid: string;
  placeOrder: (total: string) => string;
  placing: string;
  failed: string;
}

export interface CartDrawerProps {
  /** Element that opens the drawer, or a function that receives the item count. */
  trigger?: React.ReactNode | ((count: number) => React.ReactNode);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled items. */
  items?: CartItem[];
  defaultItems?: CartItem[];
  onItemsChange?: (items: CartItem[]) => void;
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  /** BCP 47 tag for money. @default browser */
  locale?: string;
  deliveryOptions?: DeliveryOption[];
  countries?: string[];
  /** Turns on the promo code field. Return null for an invalid code. */
  promo?: { apply: (code: string) => Discount | null | Promise<Discount | null> };
  /** Your payment provider's fields. Never collect card data with plain inputs in production. */
  payment?: React.ReactNode;
  /** Called with the form values. Throw to show the failure message. The cart is cleared when it resolves. */
  onCheckout?: (values: CheckoutValues, items: CartItem[]) => void | Promise<void>;
  labels?: Partial<CartLabels>;
  /** Class for the drawer panel. */
  className?: string;
}

const defaultLabels: CartLabels = {
  title: (n) => `Your cart (${n})`,
  checkoutTitle: "Checkout",
  doneTitle: "Thank you for your order",
  doneText: (e) => `We sent a receipt to ${e}.`,
  empty: "Your cart is empty.",
  continueShopping: "Continue shopping",
  close: "Close cart",
  remove: (n) => `Remove ${n}`,
  removeShort: "Remove",
  decrease: (n) => `Decrease quantity of ${n}`,
  increase: (n) => `Increase quantity of ${n}`,
  quantity: (n, q) => `${n}: quantity ${q}`,
  removed: (n) => `${n} removed.`,
  undo: "Undo",
  subtotal: "Subtotal",
  discount: "Discount",
  shipping: "Shipping",
  free: "Free",
  total: "Total",
  shippingNote: "Shipping and taxes are added at checkout.",
  freeShipping: (r) => `Add ${r} more for free shipping.`,
  freeShippingDone: "You get free shipping.",
  promoLabel: "Promo code",
  promoApply: "Apply",
  promoRemove: "Remove code",
  promoApplied: (l) => `${l} applied.`,
  promoInvalid: "That code is not valid.",
  checkout: "Checkout",
  back: "Back to cart",
  contact: "Contact",
  delivery: "Delivery",
  payment: "Payment",
  email: "Email",
  name: "Full name",
  address: "Address",
  city: "City",
  postal: "Postal code",
  country: "Country",
  required: "This field is required.",
  emailInvalid: "Enter a valid email address.",
  placeOrder: (t) => `Place order · ${t}`,
  placing: "Placing order…",
  failed: "We could not place your order. Try again.",
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const icon = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const round = (n: number) => Math.round(n * 100) / 100;
const input = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground aria-invalid:border-destructive";
const defaultDelivery: DeliveryOption[] = [{ id: "standard", label: "Standard", description: "3–5 business days", price: 0 }];
const defaultCountries = ["United States", "Canada", "United Kingdom", "Germany", "Australia"];

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function Row({
  item, labels, money, reducedMotion, onQty, onRemove,
}: {
  item: CartItem; labels: CartLabels; money: (n: number) => string; reducedMotion: boolean | null;
  onQty: (q: number) => void; onRemove: () => void;
}) {
  const max = item.maxQuantity ?? 99;
  const btn = cn("grid size-8 place-items-center rounded-md border border-input bg-background hover:bg-muted disabled:opacity-40 disabled:hover:bg-background", focus);
  return (
    <motion.li
      layout={reducedMotion ? false : "position"}
      initial={false}
      exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
      transition={spring.snappy}
      className="flex gap-3 py-4"
    >
      {item.image ? (
        <img src={item.image.src} alt={item.image.alt ?? ""} className="size-20 shrink-0 rounded-md border border-border object-cover" />
      ) : (
        <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-md border border-border bg-muted text-lg font-medium text-muted-foreground">{item.name[0]}</span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-balance">{item.name}</p>
            {item.variant && <p className="text-sm text-muted-foreground">{item.variant}</p>}
          </div>
          <p className="text-sm font-medium tabular-nums">{money(item.price * item.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2">
            <button type="button" className={btn} disabled={item.quantity <= 1} onClick={() => onQty(item.quantity - 1)}>
              <svg {...icon} className="size-3.5"><path d="M4 8h8" /></svg>
              <span className="sr-only">{labels.decrease(item.name)}</span>
            </button>
            <span className="min-w-6 text-center text-sm tabular-nums" aria-label={labels.quantity(item.name, item.quantity)}>{item.quantity}</span>
            <button type="button" className={btn} disabled={item.quantity >= max} onClick={() => onQty(item.quantity + 1)}>
              <svg {...icon} className="size-3.5"><path d="M4 8h8M8 4v8" /></svg>
              <span className="sr-only">{labels.increase(item.name)}</span>
            </button>
          </div>
          <button type="button" onClick={onRemove} aria-label={labels.remove(item.name)} className={cn("rounded-sm text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground", focus)}>
            {labels.removeShort}
          </button>
        </div>
      </div>
    </motion.li>
  );
}

/** Slide-over cart with quantity controls, undo, promo code, free-shipping progress and a three-step checkout (cart, details, confirmation). */
export function CartDrawer({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  items: controlled,
  defaultItems = [],
  onItemsChange,
  currency = "USD",
  locale,
  deliveryOptions = defaultDelivery,
  countries = defaultCountries,
  promo,
  payment,
  onCheckout,
  labels: labelOverrides,
  className,
}: CartDrawerProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides };
  const reducedMotion = useReducedMotion();
  const [openInner, setOpenInner] = React.useState(defaultOpen);
  const open = openProp ?? openInner;
  const [innerItems, setInnerItems] = React.useState(defaultItems);
  const items = controlled ?? innerItems;
  const setItems = (next: CartItem[]) => {
    if (!controlled) setInnerItems(next);
    onItemsChange?.(next);
  };

  const [step, setStep] = React.useState<"cart" | "checkout" | "done">("cart");
  const [note, setNote] = React.useState("");
  const [removed, setRemoved] = React.useState<{ item: CartItem; index: number } | null>(null);
  const [code, setCode] = React.useState("");
  const [discount, setDiscount] = React.useState<Discount | null>(null);
  const [promoState, setPromoState] = React.useState<"idle" | "checking" | "invalid">("idle");
  const [values, setValues] = React.useState<CheckoutValues>({ email: "", name: "", address: "", city: "", postal: "", country: countries[0] ?? "", delivery: deliveryOptions[0]?.id ?? "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof CheckoutValues, string>>>({});
  const [status, setStatus] = React.useState<"idle" | "placing" | "failed">("idle");
  const [doneEmail, setDoneEmail] = React.useState("");
  const form = React.useRef<HTMLFormElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);
  const seen = React.useRef(false);

  React.useEffect(() => {
    if (seen.current) title.current?.focus();
    seen.current = true;
  }, [step]);

  const money = React.useMemo(() => {
    const f = new Intl.NumberFormat(locale, { style: "currency", currency });
    return (n: number) => f.format(n);
  }, [locale, currency]);

  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = round(items.reduce((n, i) => n + i.price * i.quantity, 0));
  const off = discount ? Math.min(subtotal, round(discount.percent ? (subtotal * discount.percent) / 100 : (discount.amount ?? 0))) : 0;
  const after = round(subtotal - off);
  const opt = deliveryOptions.find((o) => o.id === values.delivery) ?? deliveryOptions[0];
  const shipping = opt ? (opt.freeOver != null && after >= opt.freeOver ? 0 : opt.price) : 0;
  const total = round(after + shipping);
  const freeAt = deliveryOptions.find((o) => o.freeOver != null)?.freeOver;

  const setOpen = (o: boolean) => {
    if (openProp === undefined) setOpenInner(o);
    onOpenChange?.(o);
    if (!o) {
      setRemoved(null);
      if (step === "done") setStep("cart");
    }
  };

  const setQty = (item: CartItem, q: number) => {
    const quantity = Math.max(1, Math.min(item.maxQuantity ?? 99, q));
    setItems(items.map((i) => (i.id === item.id ? { ...i, quantity } : i)));
    setRemoved(null);
    setNote(labels.quantity(item.name, quantity));
  };
  const remove = (item: CartItem) => {
    const index = items.findIndex((i) => i.id === item.id);
    setItems(items.filter((i) => i.id !== item.id));
    setRemoved({ item, index });
    setNote(labels.removed(item.name));
  };
  const undo = () => {
    if (!removed) return;
    const next = [...items];
    next.splice(Math.min(removed.index, next.length), 0, removed.item);
    setItems(next);
    setNote(`${removed.item.name} ${labels.undo.toLowerCase()}`);
    setRemoved(null);
  };

  const applyPromo = async () => {
    if (!promo || !code.trim()) return;
    setPromoState("checking");
    const d = await promo.apply(code.trim());
    if (d) {
      setDiscount(d);
      setPromoState("idle");
      setNote(labels.promoApplied(d.label));
    } else setPromoState("invalid");
  };

  const set = (k: keyof CheckoutValues, v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const place = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    for (const k of ["email", "name", "address", "city", "postal", "country"] as const) if (!values[k].trim()) next[k] = labels.required;
    if (!next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = labels.emailInvalid;
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setStatus("placing");
    try {
      await onCheckout?.(values, items);
      setDoneEmail(values.email.trim());
      setItems([]);
      setDiscount(null);
      setCode("");
      setStatus("idle");
      setStep("done");
    } catch {
      setStatus("failed");
    }
  };

  const heading = step === "cart" ? labels.title(count) : step === "checkout" ? labels.checkoutTitle : labels.doneTitle;
  const rtl = typeof document !== "undefined" && getComputedStyle(document.documentElement).direction === "rtl";
  const off0 = reducedMotion ? { opacity: 0 } : { x: rtl ? "-100%" : "100%" };
  const err = (k: keyof CheckoutValues) => ({ "aria-invalid": errors[k] ? (true as const) : undefined, "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined });
  const lines: [string, string, boolean?][] = [[labels.subtotal, money(subtotal)]];
  if (off) lines.push([`${labels.discount}${discount ? ` (${discount.label})` : ""}`, `−${money(off)}`]);
  if (step === "checkout") lines.push([labels.shipping, shipping === 0 ? labels.free : money(shipping)]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {trigger && <Dialog.Trigger asChild>{typeof trigger === "function" ? trigger(count) : trigger}</Dialog.Trigger>}
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-foreground/30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: duration.base, ease: ease.exit } }}
                transition={reducedMotion ? reduced : { duration: duration.base, ease: ease.enter }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <motion.div
                className={cn("fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col border-s border-border bg-background text-foreground shadow-xl", className)}
                initial={off0}
                animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
                exit={{ ...off0, transition: { duration: duration.base, ease: ease.exit } }}
                transition={reducedMotion ? reduced : spring.snappy}
              >
                <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                  <Dialog.Title ref={title} tabIndex={-1} className="text-base font-semibold outline-none">{heading}</Dialog.Title>
                  <Dialog.Close className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground", focus)}>
                    <svg {...icon} className="size-4"><path d="m4 4 8 8m0-8-8 8" /></svg>
                    <span className="sr-only">{labels.close}</span>
                  </Dialog.Close>
                </header>
                <Dialog.Description className="sr-only">{heading}</Dialog.Description>

                <div className="flex-1 overflow-y-auto px-5">
                  {step === "cart" && (
                    <>
                      {items.length === 0 ? (
                        <div className="flex flex-col items-center gap-4 py-16 text-center">
                          <p className="text-muted-foreground">{labels.empty}</p>
                          <Dialog.Close className={cn("h-10 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-muted", focus)}>{labels.continueShopping}</Dialog.Close>
                        </div>
                      ) : (
                        <>
                          {freeAt != null && (
                            <div className="pt-4">
                              <p className="mb-2 text-sm text-muted-foreground">{after >= freeAt ? labels.freeShippingDone : labels.freeShipping(money(round(freeAt - after)))}</p>
                              <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                                <div
                                  className="size-full rounded-full bg-primary transition-transform duration-(--duration-base) ease-(--ease-enter) motion-reduce:transition-none"
                                  style={{ transform: `scaleX(${Math.min(after / freeAt, 1)})`, transformOrigin: rtl ? "right" : "left" }}
                                />
                              </div>
                            </div>
                          )}
                          <ul className="divide-y divide-border">
                            <AnimatePresence initial={false}>
                              {items.map((i) => (
                                <Row key={i.id} item={i} labels={labels} money={money} reducedMotion={reducedMotion} onQty={(q) => setQty(i, q)} onRemove={() => remove(i)} />
                              ))}
                            </AnimatePresence>
                          </ul>
                        </>
                      )}
                      {removed && (
                        <p className="mb-4 flex items-center justify-between gap-3 rounded-md bg-muted px-3 py-2 text-sm">
                          <span>{labels.removed(removed.item.name)}</span>
                          <button type="button" onClick={undo} className={cn("rounded-sm font-medium underline underline-offset-4", focus)}>{labels.undo}</button>
                        </p>
                      )}
                      {promo && items.length > 0 && (
                        <div className="border-t border-border py-4">
                          {discount ? (
                            <p className="flex items-center justify-between gap-3 text-sm">
                              <span>{labels.promoApplied(discount.label)}</span>
                              <button type="button" onClick={() => { setDiscount(null); setCode(""); }} className={cn("rounded-sm text-muted-foreground underline underline-offset-4 hover:text-foreground", focus)}>{labels.promoRemove}</button>
                            </p>
                          ) : (
                            <form onSubmit={(e) => { e.preventDefault(); void applyPromo(); }} className="flex flex-col gap-1.5">
                              <label htmlFor={`${uid}-promo`} className="text-sm font-medium">{labels.promoLabel}</label>
                              <div className="flex gap-2">
                                <input id={`${uid}-promo`} value={code} onChange={(e) => { setCode(e.target.value); setPromoState("idle"); }} aria-invalid={promoState === "invalid" ? true : undefined} aria-describedby={promoState === "invalid" ? `${uid}-promo-err` : undefined} autoComplete="off" className={cn(input, focus)} />
                                <button type="submit" disabled={promoState === "checking"} className={cn("h-10 shrink-0 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-muted disabled:opacity-60", focus)}>{labels.promoApply}</button>
                              </div>
                              {promoState === "invalid" && <p id={`${uid}-promo-err`} className="text-sm text-destructive">{labels.promoInvalid}</p>}
                            </form>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {step === "checkout" && (
                    <form id={`${uid}-form`} ref={form} noValidate onSubmit={place} className="flex flex-col gap-6 py-5">
                      <fieldset className="flex flex-col gap-3">
                        <legend className="mb-1 text-sm font-semibold">{labels.contact}</legend>
                        <Field id={`${uid}-email`} label={labels.email} error={errors.email}>
                          <input id={`${uid}-email`} type="email" autoComplete="email" value={values.email} onChange={(e) => set("email", e.target.value)} {...err("email")} className={cn(input, focus)} />
                        </Field>
                        <Field id={`${uid}-name`} label={labels.name} error={errors.name}>
                          <input id={`${uid}-name`} autoComplete="name" value={values.name} onChange={(e) => set("name", e.target.value)} {...err("name")} className={cn(input, focus)} />
                        </Field>
                        <Field id={`${uid}-address`} label={labels.address} error={errors.address}>
                          <input id={`${uid}-address`} autoComplete="street-address" value={values.address} onChange={(e) => set("address", e.target.value)} {...err("address")} className={cn(input, focus)} />
                        </Field>
                        <div className="grid grid-cols-2 gap-3">
                          <Field id={`${uid}-city`} label={labels.city} error={errors.city}>
                            <input id={`${uid}-city`} autoComplete="address-level2" value={values.city} onChange={(e) => set("city", e.target.value)} {...err("city")} className={cn(input, focus)} />
                          </Field>
                          <Field id={`${uid}-postal`} label={labels.postal} error={errors.postal}>
                            <input id={`${uid}-postal`} autoComplete="postal-code" value={values.postal} onChange={(e) => set("postal", e.target.value)} {...err("postal")} className={cn(input, focus)} />
                          </Field>
                        </div>
                        <Field id={`${uid}-country`} label={labels.country} error={errors.country}>
                          <select id={`${uid}-country`} autoComplete="country-name" value={values.country} onChange={(e) => set("country", e.target.value)} {...err("country")} className={cn(input, focus)}>
                            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </Field>
                      </fieldset>

                      {deliveryOptions.length > 1 && (
                        <fieldset className="flex flex-col gap-2">
                          <legend className="mb-1 text-sm font-semibold">{labels.delivery}</legend>
                          {deliveryOptions.map((o) => {
                            const free = o.freeOver != null && after >= o.freeOver;
                            return (
                              <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-md border border-input p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-muted/50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
                                <input type="radio" name={`${uid}-delivery`} value={o.id} checked={values.delivery === o.id} onChange={() => set("delivery", o.id)} className="mt-0.5 accent-primary" />
                                <span className="flex-1">
                                  <span className="block font-medium">{o.label}</span>
                                  {o.description && <span className="block text-muted-foreground">{o.description}</span>}
                                </span>
                                <span className="font-medium tabular-nums">{free || o.price === 0 ? labels.free : money(o.price)}</span>
                              </label>
                            );
                          })}
                        </fieldset>
                      )}

                      {payment && (
                        <fieldset className="flex flex-col gap-3">
                          <legend className="mb-1 text-sm font-semibold">{labels.payment}</legend>
                          {payment}
                        </fieldset>
                      )}
                      {status === "failed" && <p role="alert" className="rounded-md border border-destructive/50 px-3 py-2 text-sm text-destructive">{labels.failed}</p>}
                    </form>
                  )}

                  {step === "done" && (
                    <div className="flex flex-col items-center gap-4 py-16 text-center">
                      <motion.span
                        aria-hidden="true"
                        className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: distance.reveal }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={reducedMotion ? reduced : spring.playful}
                      >
                        <svg {...icon} className="size-7"><path d="m3.5 8.5 3 3 6-7" /></svg>
                      </motion.span>
                      <p className="max-w-xs text-muted-foreground text-pretty">{labels.doneText(doneEmail)}</p>
                      <Dialog.Close className={cn("h-10 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-muted", focus)}>{labels.continueShopping}</Dialog.Close>
                    </div>
                  )}
                </div>

                {step !== "done" && items.length > 0 && (
                  <footer className="flex flex-col gap-3 border-t border-border px-5 py-4">
                    <dl className="flex flex-col gap-1 text-sm">
                      {lines.map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">{k}</dt>
                          <dd className="tabular-nums">{v}</dd>
                        </div>
                      ))}
                      {step === "checkout" && (
                        <div className="mt-1 flex justify-between gap-3 border-t border-border pt-2 text-base font-semibold">
                          <dt>{labels.total}</dt>
                          <dd className="tabular-nums">{money(total)}</dd>
                        </div>
                      )}
                    </dl>
                    {step === "cart" ? (
                      <>
                        <p className="text-xs text-muted-foreground">{labels.shippingNote}</p>
                        <button type="button" onClick={() => { setRemoved(null); setStep("checkout"); }} className={cn("h-11 rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90", focus)}>{labels.checkout}</button>
                      </>
                    ) : (
                      <>
                        <button type="submit" form={`${uid}-form`} disabled={status === "placing"} className={cn("h-11 rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90 disabled:opacity-60", focus)}>
                          {status === "placing" ? labels.placing : labels.placeOrder(money(total))}
                        </button>
                        <button type="button" onClick={() => setStep("cart")} className={cn("h-9 rounded-md text-sm text-muted-foreground hover:bg-muted hover:text-foreground", focus)}>{labels.back}</button>
                      </>
                    )}
                  </footer>
                )}
                <p role="status" className="sr-only">{note}</p>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

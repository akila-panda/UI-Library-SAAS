import { CartDrawer, type CartItem } from "./index";

const items: CartItem[] = [
  { id: "shirt", name: "Linen overshirt", variant: "Sand / M", price: 98, quantity: 1 },
  { id: "tote", name: "Canvas tote", variant: "Natural", price: 34, quantity: 1 },
  { id: "mugs", name: "Ceramic mug set", variant: "Set of 4", price: 42, quantity: 2, maxQuantity: 5 },
];

const field = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function DemoPayment() {
  return (
    <>
      <p className="text-sm text-muted-foreground">Demo fields. In production use your payment provider's hosted fields.</p>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Card number
        <input inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" className={field} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium">Expiry
          <input inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">CVC
          <input inputMode="numeric" autoComplete="cc-csc" placeholder="123" className={field} />
        </label>
      </div>
    </>
  );
}

export default function Demo() {
  return (
    <div className="grid place-items-center px-6 py-16">
      <CartDrawer
        defaultItems={items}
        trigger={(count) => (
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Cart
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground tabular-nums">{count}</span>
          </button>
        )}
        deliveryOptions={[
          { id: "standard", label: "Standard", description: "3–5 business days", price: 6, freeOver: 150 },
          { id: "express", label: "Express", description: "1–2 business days", price: 15 },
        ]}
        promo={{
          apply: async (code) => {
            await new Promise((r) => setTimeout(r, 400));
            const c = code.toUpperCase();
            return c === "SAVE10" ? { label: "SAVE10", percent: 10 } : c === "WELCOME5" ? { label: "WELCOME5", amount: 5 } : null;
          },
        }}
        payment={<DemoPayment />}
        onCheckout={async () => { await new Promise((r) => setTimeout(r, 800)); }}
      />
    </div>
  );
}

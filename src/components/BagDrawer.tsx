import * as React from "react";
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import type { GarmentSize, StoreProduct } from "@/src/data/catalog";
import { GarmentVisual } from "@/src/components/GarmentVisual";

export interface BagItem {
  product: StoreProduct;
  size: GarmentSize;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: GarmentSize, delta: number) => void;
  onRemoveItem: (productId: string, size: GarmentSize) => void;
  onClearBag: () => void;
}

const FREE_SHIPPING_THRESHOLD = 150;
const SHIPPING_FEE = 14;

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [step, setStep] = React.useState<"bag" | "checkout" | "confirmed">("bag");
  const [paymentMethod, setPaymentMethod] = React.useState<"card" | "cod">("card");
  const [form, setForm] = React.useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });
  const [formError, setFormError] = React.useState("");
  const [orderSnapshot, setOrderSnapshot] = React.useState<{
    orderNumber: string;
    total: number;
    itemCount: number;
    customerName: string;
    addressSummary: string;
    paymentLabel: string;
    items: BagItem[];
  } | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  React.useEffect(() => {
    if (open && items.length > 0 && step === "confirmed") {
      setStep("bag");
    }
  }, [open, items.length, step]);

  if (!open) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingCost = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingCost;
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim() || !form.postalCode.trim()) {
      setFormError("Please complete all required delivery details.");
      return;
    }
    setFormError("");
    const orderNumber = `ZM-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderSnapshot({
      orderNumber,
      total,
      itemCount: totalCount,
      customerName: form.fullName.trim(),
      addressSummary: `${form.address.trim()}, ${form.city.trim() || "Studio Dispatch"} ${form.postalCode.trim()}`,
      paymentLabel: paymentMethod === "cod" ? "Cash on Delivery" : "Card Payment",
      items: [...items],
    });
    onClearBag();
    setStep("confirmed");
  };

  const handleResetAndClose = () => {
    setStep("bag");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={handleResetAndClose}
        className="fixed inset-0 bg-foreground/35 backdrop-blur-xs transition-opacity"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="size-4 text-foreground" />
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              {step === "bag" && `Shopping Bag (${totalCount})`}
              {step === "checkout" && "Delivery & Payment"}
              {step === "confirmed" && "Order Confirmed"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close shopping bag"
            className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Free Shipping Bar (Bag Step) */}
        {step === "bag" && items.length > 0 && (
          <div className="border-b border-border bg-card/60 px-6 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {freeShippingRemaining === 0
                  ? "Complimentary express shipping unlocked"
                  : `Add $${freeShippingRemaining.toFixed(0)} more for free express shipping`}
              </span>
              <span className="font-mono text-foreground tabular-nums">
                {Math.round(shippingProgress)}%
              </span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full bg-foreground transition-[width] duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === "confirmed" && orderSnapshot ? (
            <div className="space-y-6 py-4">
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                      Order {orderSnapshot.orderNumber} Confirmed
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-foreground">
                      Preparing Shipment
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Dispatch confirmation sent for {orderSnapshot.customerName}.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Destination</span>
                  <span className="text-right font-medium text-foreground">{orderSnapshot.addressSummary}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Payment</span>
                  <span className="font-medium text-foreground">{orderSnapshot.paymentLabel}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Total Charged</span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    ${orderSnapshot.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Receipt Summary ({orderSnapshot.itemCount} {orderSnapshot.itemCount === 1 ? "piece" : "pieces"})
                </p>
                <ul className="divide-y divide-border border-y border-border">
                  {orderSnapshot.items.map((entry) => (
                    <li key={`${entry.product.id}-${entry.size}`} className="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <p className="font-medium text-foreground">{entry.product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Size {entry.size} · Qty {entry.quantity}
                        </p>
                      </div>
                      <span className="font-mono text-foreground tabular-nums">
                        ${(entry.product.price * entry.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="h-11 w-full rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-xl bg-card text-muted-foreground">
                <ShoppingBag className="size-5" />
              </div>
              <p className="mt-4 text-sm font-medium text-foreground">Your bag is empty</p>
              <p className="mt-1 max-w-[26ch] text-xs leading-relaxed text-muted-foreground">
                Lift a piece from the clothing rail or select a size in the collection grid to begin.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 h-10 rounded-lg border border-border px-4 text-xs font-medium text-foreground transition-colors hover:bg-card"
              >
                Browse the Edit
              </button>
            </div>
          ) : step === "bag" ? (
            <ul className="divide-y divide-border">
              {items.map((entry) => (
                <li key={`${entry.product.id}-${entry.size}`} className="flex gap-4 py-4">
                  <div className="relative h-24 w-18 shrink-0 overflow-hidden rounded-lg bg-card p-1.5">
                    <GarmentVisual
                      src={entry.product.image}
                      alt={entry.product.name}
                      kind={entry.product.kind}
                      color={entry.product.color}
                      trim={entry.product.trim}
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">{entry.product.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Size {entry.size} · {entry.product.colorName}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-medium text-foreground tabular-nums">
                        ${(entry.product.price * entry.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-border">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${entry.product.name}`}
                          onClick={() => onUpdateQty(entry.product.id, entry.size, -1)}
                          className="inline-flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs text-foreground tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${entry.product.name}`}
                          onClick={() => onUpdateQty(entry.product.id, entry.size, 1)}
                          className="inline-flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${entry.product.name}`}
                        onClick={() => onRemoveItem(entry.product.id, entry.size)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="rounded-lg border border-border bg-card/70 p-3.5 text-xs text-muted-foreground">
                Free express shipping unlocked at ${FREE_SHIPPING_THRESHOLD}. Cash on Delivery and card checkout supported.
              </div>

              {formError && (
                <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}

              <div className="space-y-3">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-medium text-foreground">
                    Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Alex Mercer"
                    className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-email" className="block text-xs font-medium text-foreground">
                      Email
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="alex@studio.com"
                      className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" className="block text-xs font-medium text-foreground">
                      Phone
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+1 555 240 1982"
                      className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="chk-address" className="block text-xs font-medium text-foreground">
                    Street Address
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="42 Mercer Street, Apt 4B"
                    className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-city" className="block text-xs font-medium text-foreground">
                      City
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="New York"
                      className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-zip" className="block text-xs font-medium text-foreground">
                      Postal Code
                    </label>
                    <input
                      id="chk-zip"
                      type="text"
                      required
                      value={form.postalCode}
                      onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                      placeholder="10013"
                      className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <span className="block text-xs font-medium text-foreground">Payment Method</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`h-10 rounded-lg border text-xs font-medium transition-colors ${
                        paymentMethod === "card"
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground hover:bg-card"
                      }`}
                    >
                      Card Checkout
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`h-10 rounded-lg border text-xs font-medium transition-colors ${
                        paymentMethod === "cod"
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground hover:bg-card"
                      }`}
                    >
                      Cash on Delivery
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== "confirmed" && items.length > 0 && (
          <div className="border-t border-border bg-background px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Express Shipping</span>
                <span className="font-mono tabular-nums">
                  {shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-semibold text-foreground">
                <span>Total</span>
                <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
              </div>
            </div>

            {step === "bag" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
              >
                Proceed to Checkout
                <ArrowRight className="size-4" />
              </button>
            ) : (
              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep("bag")}
                  className="h-12 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-card"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="h-12 flex-1 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
                >
                  Place Order — ${total.toFixed(2)}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

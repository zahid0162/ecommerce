import * as React from "react";
import { RotateCw, X, Check } from "lucide-react";
import type { GarmentSize, StoreProduct } from "@/src/data/catalog";
import { GarmentVisual } from "@/src/components/GarmentVisual";

interface ProductDetailModalProps {
  product: StoreProduct | null;
  onClose: () => void;
  onAddToBag: (product: StoreProduct, size: GarmentSize) => void;
}

export function ProductDetailModal({ product, onClose, onAddToBag }: ProductDetailModalProps) {
  const [face, setFace] = React.useState<"front" | "back">("front");
  const [selectedSize, setSelectedSize] = React.useState<GarmentSize>("M");
  const [justAdded, setJustAdded] = React.useState(false);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!product) return;
    setFace("front");
    setSelectedSize("M");
    setJustAdded(false);
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        setFace((prev) => (prev === "front" ? "back" : "front"));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`pdp-title-${product.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/35 backdrop-blur-sm transition-opacity"
      />

      <div className="relative z-10 grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-border bg-background shadow-2xl md:grid-cols-[1.1fr_1fr]">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute right-4 top-4 z-20 inline-flex size-10 items-center justify-center rounded-lg border border-border bg-background/90 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" />
        </button>

        {/* Left: Sticky Garment Stage */}
        <div className="flex flex-col justify-between bg-card p-6 sm:p-10">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">{product.sku}</span>
            <span>{face === "front" ? "Front View" : "Back View"}</span>
          </div>

          <div className="relative mx-auto my-6 aspect-[200/310] h-[300px] sm:h-[380px]">
            <GarmentVisual
              src={face === "back" ? product.backImage ?? product.image : product.image}
              alt={`${product.name} (${face})`}
              kind={product.kind}
              color={product.color}
              trim={product.trim}
              side={face}
            />
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setFace("front")}
              className={`h-10 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                face === "front"
                  ? "bg-foreground text-background"
                  : "border border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => setFace("back")}
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                face === "back"
                  ? "bg-foreground text-background"
                  : "border border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              <RotateCw className="size-3.5" />
              Back
            </button>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {product.categoryLabel} · {product.fabricWeight}
              </p>
              <div className="mt-2 flex items-baseline justify-between gap-4 pr-8">
                <h2
                  id={`pdp-title-${product.id}`}
                  className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                >
                  {product.name}
                </h2>
                <span className="font-mono text-lg font-medium text-foreground tabular-nums">
                  ${product.price}
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <span
                className="inline-block size-3.5 rounded-full border border-foreground/20"
                style={{ backgroundColor: product.color }}
                aria-hidden="true"
              />
              <span>Colour: {product.colorName}</span>
              <span aria-hidden="true">·</span>
              <span>In stock</span>
            </div>

            {/* Size Selector */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">Select Size</span>
                <span className="text-muted-foreground">{product.fit}</span>
              </div>
              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Choose garment size">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={selectedSize === sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`h-11 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                      selectedSize === sz
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:border-foreground/50"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Technical Spec Table */}
            <dl className="divide-y divide-border border-y border-border text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Cloth weight</dt>
                <dd className="font-mono text-foreground tabular-nums">{product.fabricWeight}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Construction</dt>
                <dd className="text-foreground">{product.details?.join(" · ")}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Care</dt>
                <dd className="text-right text-foreground">{product.care}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-6 text-sm font-medium text-background transition-all duration-150 hover:bg-foreground/90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {justAdded ? (
                <>
                  <Check className="size-4" />
                  Added to Bag ({selectedSize})
                </>
              ) : (
                `Add to Bag — $${product.price}`
              )}
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Complimentary express shipping on orders over $150 · 30-day studio returns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

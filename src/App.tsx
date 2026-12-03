import * as React from "react";
import { ArrowDown, ArrowUpRight, Check, Search, ShoppingBag } from "lucide-react";
import ClothingRailHero, { type RailGarment } from "@/components/ui/product-rail-gallery";
import {
  CATEGORY_TABS,
  STORE_PRODUCTS,
  type GarmentSize,
  type StoreCategory,
  type StoreProduct,
} from "@/src/data/catalog";
import { GarmentVisual } from "@/src/components/GarmentVisual";
import { ProductDetailModal } from "@/src/components/ProductDetailModal";
import { BagDrawer, type BagItem } from "@/src/components/BagDrawer";

type SortMode = "featured" | "price-asc" | "price-desc";

function RailQuickPurchase({
  item,
  onAdd,
}: {
  item: RailGarment;
  onAdd: (product: StoreProduct, size: GarmentSize) => void;
}) {
  const [size, setSize] = React.useState<GarmentSize>("M");
  const [added, setAdded] = React.useState(false);
  const product = STORE_PRODUCTS.find((p) => p.id === item.id);
  if (!product) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Size</span>
        {product.sizes.map((sz) => (
          <button
            key={sz}
            type="button"
            aria-pressed={size === sz}
            onClick={() => setSize(sz)}
            className={`h-9 min-w-[2.5rem] rounded-md border px-2.5 text-xs font-medium transition-colors ${
              size === sz
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:border-foreground/50"
            }`}
          >
            {sz}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          onAdd(product, size);
          setAdded(true);
          window.setTimeout(() => setAdded(false), 1400);
        }}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
      >
        {added ? (
          <>
            <Check className="size-4" />
            Added to Bag ({size})
          </>
        ) : (
          `Add to Bag — $${product.price}`
        )}
      </button>
    </div>
  );
}

function ProductCard({
  product,
  onSelect,
  onAddToBag,
}: {
  product: StoreProduct;
  onSelect: (product: StoreProduct) => void;
  onAddToBag: (product: StoreProduct, size: GarmentSize) => void;
}) {
  const [selectedSize, setSelectedSize] = React.useState<GarmentSize>("M");
  const [hovered, setHovered] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(product);
          }
        }}
        aria-label={`Inspect ${product.name}`}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-xl bg-card p-6 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-mono tabular-nums">{product.sku}</span>
          <span>{hovered && product.backImage ? "Back" : "Front"}</span>
        </div>

        <div className="relative mx-auto mt-2 h-[86%] w-full">
          <GarmentVisual
            src={hovered && product.backImage ? product.backImage : product.image}
            alt={product.name}
            kind={product.kind}
            color={product.color}
            trim={product.trim}
            side={hovered && product.backImage ? "back" : "front"}
            className="transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">
            {product.categoryLabel} · {product.fabricWeight} · {product.colorName}
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="text-left text-base font-semibold tracking-tight text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.name}
            </button>
            <span className="font-mono text-[15px] font-medium text-foreground tabular-nums">
              ${product.price}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <div className="flex items-center gap-1" role="group" aria-label={`Size for ${product.name}`}>
            {product.sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={selectedSize === sz}
                onClick={() => setSelectedSize(sz)}
                className={`h-10 min-w-[2.25rem] rounded-lg border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedSize === sz
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-colors duration-150 hover:bg-foreground/90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {justAdded ? (
              <>
                <Check className="size-3.5" />
                Added
              </>
            ) : (
              "Add to Bag"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function EditorialPhoto({
  src,
  alt,
  fallbackTitle,
  className = "",
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-card via-muted to-border p-8 text-center ${className}`}
      >
        <p className="font-display text-lg font-semibold text-foreground">{fallbackTitle}</p>
        <p className="mt-1 text-xs text-muted-foreground">Zaima&apos;s Textile Archive</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function App() {
  const [category, setCategory] = React.useState<StoreCategory>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortMode, setSortMode] = React.useState<SortMode>("featured");
  const [activeProduct, setActiveProduct] = React.useState<StoreProduct | null>(null);
  const [bagOpen, setBagOpen] = React.useState(false);
  const [bagItems, setBagItems] = React.useState<BagItem[]>([
    { product: STORE_PRODUCTS[0], size: "M", quantity: 1 },
  ]);
  const [newsletterEmail, setNewsletterEmail] = React.useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = React.useState(false);

  const totalBagCount = React.useMemo(
    () => bagItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [bagItems],
  );

  const handleAddToBag = React.useCallback((product: StoreProduct, size: GarmentSize) => {
    setBagItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.product.id === product.id && entry.size === size,
      );
      if (existingIndex >= 0) {
        return prev.map((entry, idx) =>
          idx === existingIndex ? { ...entry, quantity: entry.quantity + 1 } : entry,
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  }, []);

  const handleUpdateQty = React.useCallback(
    (productId: string, size: GarmentSize, delta: number) => {
      setBagItems((prev) =>
        prev
          .map((entry) =>
            entry.product.id === productId && entry.size === size
              ? { ...entry, quantity: entry.quantity + delta }
              : entry,
          )
          .filter((entry) => entry.quantity > 0),
      );
    },
    [],
  );

  const handleRemoveItem = React.useCallback((productId: string, size: GarmentSize) => {
    setBagItems((prev) =>
      prev.filter((entry) => !(entry.product.id === productId && entry.size === size)),
    );
  }, []);

  const filteredProducts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = STORE_PRODUCTS.filter((item) => {
      const matchesCat = category === "all" || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.colorName.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortMode === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [category, searchQuery, sortMode]);

  const scrollToCollection = (targetCategory?: StoreCategory) => {
    if (targetCategory) setCategory(targetCategory);
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-6">
          <a
            href="#rail"
            className="font-display text-lg font-bold tracking-tight text-foreground whitespace-nowrap shrink-0"
          >
            Zaima&apos;s
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"
          >
            <a
              href="#rail"
              className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
            >
              The Rail
            </a>
            <a
              href="#collection"
              className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
            >
              Collection
            </a>
            <a
              href="#materials"
              className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
            >
              Materials
            </a>
            <a
              href="#atelier"
              className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
            >
              Atelier
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Open shopping bag with ${totalBagCount} items`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-colors hover:bg-foreground/90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShoppingBag className="size-3.5" />
              <span>Bag</span>
              <span className="font-mono tabular-nums">({totalBagCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Section 1: Interactive Clothing Rail Hero */}
        <div id="rail" className="border-b border-border">
          <ClothingRailHero
            items={STORE_PRODUCTS}
            hanger="none"
            eyebrow="Autumn / Winter Capsule · Ten Pieces on the Rail"
            heading="A clothing rail you can handle, right on the page."
            caption="Brush along the rail, slide a hanger, or lift any piece to inspect the back and select your size."
            autoplay
            renderDetailAction={(item) => (
              <RailQuickPurchase item={item} onAdd={handleAddToBag} />
            )}
            action={
              <button
                type="button"
                onClick={() => scrollToCollection()}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-6 text-sm font-medium text-background shadow-sm transition-transform duration-150 hover:-translate-y-px hover:bg-foreground/90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Shop the edit
                <ArrowDown className="size-4" />
              </button>
            }
          />
        </div>

        {/* Section 2: Shoppable Collection Grid */}
        <section id="collection" className="mx-auto max-w-[1320px] px-6 py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Season Catalog · {filteredProducts.length} of {STORE_PRODUCTS.length} pieces
              </p>
              <h2 className="mt-2 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                Core Jersey, Shirting &amp; Heavyweight Knitwear
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search garments or colours..."
                  aria-label="Search garments"
                  className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-colors focus:border-foreground sm:w-60"
                />
              </div>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort garments"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter collection by category"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`h-10 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-foreground text-background"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 3-Column Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-xl bg-card px-6 py-16 text-center">
              <p className="text-base font-medium text-foreground">
                No pieces match &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Reset filters to view all ten garments from the current edit.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setSearchQuery("");
                }}
                className="mt-5 h-10 rounded-lg bg-foreground px-4 text-xs font-medium text-background"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setActiveProduct}
                  onAddToBag={handleAddToBag}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Material Provenance & Studio Atelier */}
        <section id="materials" className="border-t border-border bg-card/55 py-16 sm:py-24">
          <div className="mx-auto max-w-[1320px] space-y-14 px-6">
            <div
              id="atelier"
              className="grid items-stretch gap-8 overflow-hidden rounded-xl border border-border bg-background lg:grid-cols-[1.2fr_1fr]"
            >
              <div className="relative min-h-[260px] lg:min-h-[420px]">
                <EditorialPhoto
                  src="/src/assets/images/studio_showroom_rack_1796303380871.jpg"
                  alt="Zaima's showroom garment rail displaying bone cotton tees, olive wool knitwear, and slate hoodies"
                  fallbackTitle="Zaima's Atelier"
                  className="size-full object-cover lg:absolute lg:inset-0"
                />
              </div>

              <div className="flex flex-col justify-between p-8 sm:p-10">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    Atelier Standards
                  </p>
                  <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                    Built around cloth weight, proportion, and repeatable silhouettes.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    Every piece in the ten-garment capsule is milled to a specific hand-weight—from
                    dry-hand 240 gsm organic jersey to 400 gsm diagonal loopback fleece and
                    5-gauge Scottish lambswool—so layers sit cleanly together on and off the rail.
                  </p>
                </div>

                <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
                  <div>
                    <dt className="text-xs text-muted-foreground">Jersey</dt>
                    <dd className="mt-1 font-mono text-base font-medium text-foreground tabular-nums">
                      240 gsm
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Loopback Fleece</dt>
                    <dd className="mt-1 font-mono text-base font-medium text-foreground tabular-nums">
                      400 gsm
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Free Express</dt>
                    <dd className="mt-1 font-mono text-base font-medium text-foreground tabular-nums">
                      $150+
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* 2-Column Textile Provenance Grid */}
            <div className="grid gap-8 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-border bg-background">
                <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                  <EditorialPhoto
                    src="/src/assets/images/fabric_heavyweight_cotton_1796303381763.jpg"
                    alt="Close-up of draped 240 gsm organic bone cotton jersey and forest piqué cotton"
                    fallbackTitle="240 gsm Organic Cotton & Piqué"
                    className="size-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <p className="text-xs text-muted-foreground">
                    Portugal · Ring-spun Organic Cotton
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                    Combed 240 gsm Jersey &amp; Honeycomb Piqué
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Pre-shrunk and enzyme-washed for a structured drape that holds its collar line
                    across seasons without twisting.
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-border bg-background">
                <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                  <EditorialPhoto
                    src="/src/assets/images/fabric_lambswool_fleece_1796303381017.jpg"
                    alt="Olive 5-gauge lambswool knit cardigan with horn buttons next to brushed heather grey fleece"
                    fallbackTitle="5-Gauge Lambswool & 400 gsm Fleece"
                    className="size-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <p className="text-xs text-muted-foreground">
                    Scotland &amp; Portugal · Cold-Weather Layers
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                    5-Gauge Lambswool &amp; Brushed 400 gsm Fleece
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Cardigans finished with carved hardwood buttons and high-density ribbed cuffs,
                    paired with heavyweight fleece that softens with wear.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-6 py-14 md:grid-cols-[1.2fr_0.8fr_1fr]">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-foreground">Zaima&apos;s</p>
            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
              Contemporary everyday garments engineered in small seasonal runs. Complimentary express
              shipping over $150 and 30-day studio returns.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Categories
            </p>
            <ul className="mt-3 space-y-2 text-sm text-foreground">
              {CATEGORY_TABS.map((tab) => (
                <li key={tab.id}>
                  <button
                    type="button"
                    onClick={() => scrollToCollection(tab.id)}
                    className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span>{tab.label}</span>
                    <ArrowUpRight className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Studio Dispatch
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Receive early notice when new colourways hang on the rail.
            </p>
            {newsletterSubscribed ? (
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent">
                <Check className="size-4" />
                You are on the studio dispatch list.
              </p>
            ) : (
              <form onSubmit={handleNewsletter} className="mt-4 flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@domain.com"
                  aria-label="Email for studio dispatch"
                  className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                />
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-colors hover:bg-foreground/90 whitespace-nowrap shrink-0"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="border-t border-border">
          <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
            <p>&copy; {new Date().getFullYear()} Zaima&apos;s. All rights reserved.</p>
            <p>Tees · Knitwear · Fleece · Shirting</p>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
      />

      {/* Slide-Over Shopping Bag & Checkout Drawer */}
      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
      />
    </div>
  );
}

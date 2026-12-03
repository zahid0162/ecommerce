import * as React from "react";
import { Fabric, type GarmentKind } from "@/components/ui/product-rail-gallery";

interface GarmentVisualProps {
  src?: string;
  alt: string;
  kind?: GarmentKind;
  color?: string;
  trim?: string;
  side?: "front" | "back";
  className?: string;
}

export function GarmentVisual({
  src,
  alt,
  kind = "tee",
  color = "#E5E4DF",
  trim,
  side = "front",
  className = "",
}: GarmentVisualProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  const resolvedTrim = trim ?? `color-mix(in oklab, ${color} 86%, black)`;

  if (!src || failed) {
    return (
      <div className={`relative flex size-full items-center justify-center ${className}`}>
        <div className="relative aspect-[200/310] h-full max-w-full">
          <Fabric uid={uid} kind={kind} side={side} color={color} trim={resolvedTrim} />
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(true)}
      className={`size-full select-none object-contain ${className}`}
    />
  );
}

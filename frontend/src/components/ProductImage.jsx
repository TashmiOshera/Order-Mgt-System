import { useEffect, useState } from "react";

export default function ProductImage({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className={`grid place-items-center bg-slate-100 text-xs font-semibold text-slate-400 ${className}`} aria-label="No product image">
        IMG
      </div>
    );
  }

  return (
    <img
      alt={alt}
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
      src={src}
    />
  );
}

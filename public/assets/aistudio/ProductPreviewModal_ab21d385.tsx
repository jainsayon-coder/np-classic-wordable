import { useEffect, useState } from 'react';
import { ImageOff, X } from 'lucide-react';
import { Product } from '../types/product';
import { formatInrPrice } from '../utils/imageUtils';

interface ProductPreviewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductPreviewModal({ product, onClose }: ProductPreviewModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.dressType} details`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 text-stone-700 hover:text-stone-900 border border-stone-200 shadow-xs transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="aspect-[3/4] w-full max-h-[65vh] bg-[#F3F1ED] overflow-hidden">
          {!imgError && product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.dressType}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
              <ImageOff className="w-8 h-8 mb-2" aria-hidden="true" />
              <span className="text-sm text-stone-500">{product.dressType}</span>
            </div>
          )}
        </div>

        <div className="p-6 flex items-center justify-between gap-4 bg-white border-t border-stone-100">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              mp classic wardrop
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-stone-900">
              {product.dressType}
            </h3>
          </div>
          <p className="text-xl font-semibold text-stone-900 tabular-nums whitespace-nowrap shrink-0">
            {formatInrPrice(product.price)}
          </p>
        </div>
      </div>
    </div>
  );
}

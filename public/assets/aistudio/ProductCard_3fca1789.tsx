import { useState } from 'react';
import { ImageOff, Trash2 } from 'lucide-react';
import { Product } from '../types/product';
import { formatInrPrice } from '../utils/imageUtils';

interface ProductCardProps {
  product: Product;
  isAdmin: boolean;
  onRemove: (id: string) => Promise<void>;
  onInspect: (product: Product) => void;
}

export function ProductCard({ product, isAdmin, onRemove, onInspect }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const handleConfirmRemove = async () => {
    setRemoving(true);
    try {
      await onRemove(product.id);
    } finally {
      setRemoving(false);
      setConfirmingRemove(false);
    }
  };

  return (
    <article className="group bg-white border border-stone-200/80 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col">
      <button
        type="button"
        onClick={() => onInspect(product)}
        className="relative w-full aspect-[3/4] bg-[#F3F1ED] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-stone-900"
        aria-label={`View ${product.dressType} priced at ${formatInrPrice(product.price)}`}
      >
        {!imgError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.dressType}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center px-4 text-center text-stone-400 bg-gradient-to-b from-stone-100 to-stone-200/70">
            <ImageOff className="w-7 h-7 mb-2" aria-hidden="true" />
            <span className="text-xs font-medium text-stone-500">{product.dressType}</span>
          </div>
        )}
      </button>

      <div className="p-4 sm:p-5 flex items-center justify-between gap-3 bg-white">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
            Apparel
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-stone-900 truncate">
            {product.dressType}
          </h3>
        </div>
        <p className="text-base font-semibold text-stone-900 tabular-nums whitespace-nowrap shrink-0">
          {formatInrPrice(product.price)}
        </p>
      </div>

      {isAdmin && (
        <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-stone-100 bg-white">
          {confirmingRemove ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-600">Remove item?</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={removing}
                  onClick={() => setConfirmingRemove(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={removing}
                  onClick={handleConfirmRemove}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {removing ? 'Removing...' : 'Confirm'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingRemove(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 bg-red-50/70 hover:bg-red-100 border border-red-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}

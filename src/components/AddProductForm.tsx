import React, { useRef, useState } from 'react';
import { Check, Link as LinkIcon, Plus, Upload, X } from 'lucide-react';
import { DRESS_TYPES, DressType, NewProductInput } from '../types/product';
import { compressImageFile } from '../utils/imageUtils';

interface AddProductFormProps {
  onAddProduct: (input: NewProductInput) => Promise<void>;
}

export function AddProductForm({ onAddProduct }: AddProductFormProps) {
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [dressType, setDressType] = useState<DressType>('Dress');
  const [price, setPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setSuccessMessage('');
    setProcessingImage(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      setImageUrl(compressedDataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files?.[0];
    void handleFileChange(droppedFile);
  };

  const clearImage = () => {
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const parsedPrice = Number(price);
    if (!imageUrl.trim()) {
      setError('Please upload a dress photo or paste an image URL.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Please enter a valid price greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddProduct({
        imageUrl: imageUrl.trim(),
        dressType,
        price: parsedPrice,
      });
      setImageUrl('');
      setPrice('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setSuccessMessage('Product added to catalog.');
      window.setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="add-product-heading"
      className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 border-b border-stone-100">
        <div>
          <h2 id="add-product-heading" className="font-display text-2xl font-semibold text-stone-900">
            Add Product
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Upload a new dress photo, choose its type, and set the store price.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-stone-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setImageMode('upload')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              imageMode === 'upload'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Upload Photo</span>
          </button>
          <button
            type="button"
            onClick={() => setImageMode('url')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              imageMode === 'url'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Image URL</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          {imageMode === 'upload' ? (
            imageUrl ? (
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F3F1ED] border border-stone-200">
                <img
                  src={imageUrl}
                  alt="Selected dress preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove selected photo"
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-stone-900/80 text-white hover:bg-stone-900 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className="aspect-[4/3] w-full rounded-xl border border-dashed border-stone-300 bg-[#FAF9F7] hover:bg-stone-100/70 hover:border-stone-400 transition-colors flex flex-col items-center justify-center px-6 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              >
                <Upload className="w-6 h-6 text-stone-500 mb-2.5" aria-hidden="true" />
                <p className="text-sm font-medium text-stone-800">
                  {processingImage ? 'Preparing photo...' : 'Drop dress photo or click to browse'}
                </p>
                <p className="mt-1 text-xs text-stone-500">JPG, PNG, or WebP</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => void handleFileChange(e.target.files?.[0])}
                  className="sr-only"
                />
              </div>
            )
          ) : (
            <div className="space-y-3">
              <div>
                <label htmlFor="image-url-input" className="block text-xs font-medium text-stone-700 mb-1.5">
                  Photo URL
                </label>
                <input
                  id="image-url-input"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/dress.jpg"
                  className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-stone-900 transition-colors"
                />
              </div>
              {imageUrl && (
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F3F1ED] border border-stone-200">
                  <img
                    src={imageUrl}
                    alt="URL preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dress-type-select" className="block text-xs font-medium text-stone-700 mb-1.5">
                Dress Type
              </label>
              <select
                id="dress-type-select"
                value={dressType}
                onChange={(e) => setDressType(e.target.value as DressType)}
                className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-stone-900 transition-colors"
              >
                {DRESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dress-price-input" className="block text-xs font-medium text-stone-700 mb-1.5">
                Price (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-500">
                  ₹
                </span>
                <input
                  id="dress-price-input"
                  type="number"
                  min="1"
                  max="10000000"
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="1499"
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm text-stone-900 bg-white border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:border-stone-900 transition-colors"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}

          {successMessage && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700" role="status">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{successMessage}</span>
            </p>
          )}

          <div className="pt-1 flex items-center justify-end">
            <button
              type="submit"
              disabled={submitting || processingImage}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-stone-900 hover:bg-stone-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Saving...' : 'Add Product'}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

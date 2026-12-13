import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AddProductForm } from './components/AddProductForm';
import { AdminPasscodeModal } from './components/AdminPasscodeModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductPreviewModal } from './components/ProductPreviewModal';
import { addProduct, removeProduct, subscribeToProducts } from './services/productService';
import { NewProductInput, Product } from './types/product';

const ADMIN_SESSION_KEY = 'mp_classic_wardrop_admin';

function Storefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showPasscodeModal, setShowPasscodeModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    setLoadError('');

    const unsubscribe = subscribeToProducts(
      (items) => {
        setProducts(items);
        setLoading(false);
      },
      (err) => {
        setLoadError(err.message || 'Unable to load products from catalog.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const availableTypes = useMemo(() => {
    const types = Array.from(new Set(products.map((item) => item.dressType)));
    return ['All', ...types];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedType === 'All') return products;
    return products.filter((item) => item.dressType === selectedType);
  }, [products, selectedType]);

  useEffect(() => {
    if (selectedType !== 'All' && !availableTypes.includes(selectedType)) {
      setSelectedType('All');
    }
  }, [availableTypes, selectedType]);

  const handleUnlockAdmin = () => {
    setIsAdmin(true);
    setShowPasscodeModal(false);
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
  };

  const handleExitAdmin = () => {
    setIsAdmin(false);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage failures
    }
  };

  const handleAddProduct = async (input: NewProductInput) => {
    await addProduct(input);
  };

  const handleRemoveProduct = async (productId: string) => {
    await removeProduct(productId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-stone-900">
      <Header
        isAdmin={isAdmin}
        onAdminClick={() => setShowPasscodeModal(true)}
        onExitAdmin={handleExitAdmin}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-12">
        {isAdmin && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 px-4 py-3 bg-white border border-stone-200 rounded-xl">
              <div className="flex items-center gap-2.5 text-sm text-stone-800">
                <ShieldCheck className="w-4 h-4 text-stone-900 shrink-0" aria-hidden="true" />
                <span className="font-medium">Admin Mode active</span>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <span className="text-stone-500 hidden sm:inline">
                  You can add new dresses or remove existing items below.
                </span>
              </div>
              <button
                type="button"
                onClick={handleExitAdmin}
                className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to Customer View
              </button>
            </div>

            <AddProductForm onAddProduct={handleAddProduct} />
          </div>
        )}

        <section id="shop-products" aria-labelledby="shop-products-heading" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-stone-200 pb-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-stone-500">
                mp classic wardrop
              </p>
              <h1
                id="shop-products-heading"
                className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900"
              >
                Shop Products
              </h1>
            </div>

            {!loading && products.length > 0 && (
              <div className="flex items-center gap-3 text-sm text-stone-500">
                <span className="tabular-nums">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
                </span>
              </div>
            )}
          </div>

          {!loading && availableTypes.length > 2 && (
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 rounded-lg w-fit">
              {availableTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedType === type
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="bg-white border border-stone-200/80 rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[3/4] bg-stone-200/70" />
                  <div className="p-5 flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="h-3 w-12 bg-stone-200 rounded" />
                      <div className="h-4 w-24 bg-stone-200 rounded" />
                    </div>
                    <div className="h-4 w-16 bg-stone-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="bg-white border border-stone-200 rounded-xl p-8 text-center">
              <p className="text-sm font-medium text-stone-900">Unable to load products</p>
              <p className="mt-1 text-xs text-stone-500 max-w-md mx-auto">
                Please verify your connection to the catalog and try refreshing the page.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-stone-200/80 rounded-xl py-16 px-6 text-center">
              <p className="font-display text-xl font-medium text-stone-800">
                No products available yet
              </p>
              <p className="mt-2 text-sm text-stone-500">
                {isAdmin
                  ? 'Use the Add Product form above to publish your first garment.'
                  : 'New pieces from mp classic wardrop will appear here soon.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isAdmin={isAdmin}
                  onRemove={handleRemoveProduct}
                  onInspect={setInspectedProduct}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-stone-200/80 bg-[#FAF9F7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <span className="font-medium text-stone-700">mp classic wardrop</span>
          <span>© {new Date().getFullYear()} mp classic wardrop. All rights reserved.</span>
        </div>
      </footer>

      <AdminPasscodeModal
        isOpen={showPasscodeModal}
        onClose={() => setShowPasscodeModal(false)}
        onSuccess={handleUnlockAdmin}
      />

      <ProductPreviewModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}

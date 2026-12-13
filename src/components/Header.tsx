import { Lock, LogOut } from 'lucide-react';

interface HeaderProps {
  isAdmin: boolean;
  onAdminClick: () => void;
  onExitAdmin: () => void;
}

export function Header({ isAdmin, onAdminClick, onExitAdmin }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-stone-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#shop-products"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
        >
          mp classic wardrop
        </a>

        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-stone-600">
          <a
            href="#shop-products"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
          >
            Shop Products
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-stone-900 bg-white border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exit Admin</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onAdminClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 bg-transparent border border-stone-300 rounded-lg hover:border-stone-900 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

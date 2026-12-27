import { Heart, LogOut, Package, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function AccountModal({ isOpen, onClose, products }) {
  const { user, orders, wishlistIds, login, register, logout, toggleWishlist } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [tab, setTab] = useState('profile'); // 'profile' | 'wishlist' | 'orders'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (authMode === 'login') {
        await login({ email: form.email, password: form.password });
        showToast('Signed in (demo session)');
      } else {
        await register({ name: form.name, email: form.email, password: form.password });
        showToast('Account created (demo session)');
      }
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Customer account"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-brand-900">
                My Account
              </h2>
              <p className="text-[11px] text-slate-500">
                Ready for Spring Boot JWT Auth
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-surface-soft"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b border-surface-border bg-surface-soft/60 p-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`rounded-lg py-2 transition ${
              tab === 'profile' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500 hover:text-brand-800'
            }`}
          >
            {user ? 'Profile' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => setTab('wishlist')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 transition ${
              tab === 'wishlist' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500 hover:text-brand-800'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Saved ({savedProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 transition ${
              tab === 'orders' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500 hover:text-brand-800'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Orders ({orders.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'profile' && (
            user ? (
              <div className="space-y-5">
                <div className="flex items-center gap-4 rounded-2xl border border-surface-border bg-surface-soft p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-900 text-lg font-bold text-saffron-400">
                    {user.name[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-brand-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span className="mt-1 inline-flex rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      Demo Session (localStorage)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <button
                    type="button"
                    onClick={() => setTab('wishlist')}
                    className="rounded-2xl border border-surface-border p-4 transition hover:border-brand-200 hover:bg-brand-50/40"
                  >
                    <p className="text-2xl font-bold text-brand-900">{savedProducts.length}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Saved Items</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="rounded-2xl border border-surface-border p-4 transition hover:border-brand-200 hover:bg-brand-50/40"
                  >
                    <p className="text-2xl font-bold text-brand-900">{orders.length}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Demo Orders</p>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    showToast('Signed out', 'info');
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-accent-50 hover:text-accent-600 hover:border-accent-200"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex gap-2 rounded-xl bg-surface-soft p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setError('');
                    }}
                    className={`flex-1 rounded-lg py-2 ${authMode === 'login' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setError('');
                    }}
                    className={`flex-1 rounded-lg py-2 ${authMode === 'register' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500'}`}
                  >
                    Create Account
                  </button>
                </div>

                <p className="mb-4 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs text-brand-800">
                  Demo login mode is active locally. API calls automatically switch to <code className="font-mono">/api/auth/*</code> when Spring Boot is connected.
                </p>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {authMode === 'register' && (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="acc-name">
                        Full Name
                      </label>
                      <input
                        id="acc-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      />
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="acc-email">
                      Email Address
                    </label>
                    <input
                      id="acc-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="acc-password">
                      Password
                    </label>
                    <input
                      id="acc-password"
                      type="password"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                    />
                  </div>

                  {error && <p className="text-xs font-medium text-accent-600">{error}</p>}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full rounded-xl bg-brand-900 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
                  >
                    {busy
                      ? 'Please wait...'
                      : authMode === 'login'
                        ? 'Sign In (Demo)'
                        : 'Create Demo Account'}
                  </button>
                </form>
              </div>
            )
          )}

          {tab === 'wishlist' && (
            savedProducts.length === 0 ? (
              <div className="py-10 text-center">
                <Heart className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-brand-900">No saved items yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Tap the heart icon on any book or stationery item to keep it handy.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-surface-border">
                {savedProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-surface-border bg-surface-soft">
                      <ProductVisual product={p} size="thumb" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-brand-900">{p.title}</p>
                      <p className="text-xs font-medium text-slate-500">{formatINR(p.price)}</p>
                    </div>
                    <button
                      type="button"
                      disabled={p.stock <= 0}
                      onClick={() => {
                        if (addItem(p, 1)) {
                          showToast(`Added "${p.shortTitle || p.title}" to cart`);
                        }
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-600 px-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.id)}
                      aria-label={`Remove ${p.title} from saved items`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-accent-50 hover:text-accent-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )
          )}

          {tab === 'orders' && (
            orders.length === 0 ? (
              <div className="py-10 text-center">
                <Package className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-brand-900">No orders placed yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Complete the demo checkout in your cart to view saved order summaries here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div key={ord.id} className="rounded-2xl border border-surface-border bg-surface-soft/70 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-brand-900">{ord.id}</span>
                      <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800">
                        Demo Saved
                      </span>
                    </div>
                    <p className="mt-1 text-slate-500">
                      {new Date(ord.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })} • {ord.fulfillment === 'pickup' ? 'Store Pickup' : 'Delivery'}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between border-t border-surface-border pt-2 font-semibold text-brand-900">
                      <span>{ord.totals?.itemCount ?? ord.items?.length} items</span>
                      <span>{formatINR(ord.totals?.grandTotal ?? 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

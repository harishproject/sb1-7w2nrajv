import { useEffect, useState } from 'react';
import { ShoppingCart, User, LogOut, Package, XCircle, Watch, Tag } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import { AuthModal } from './components/AuthModal';
import { ProductCard } from './components/ProductCard';
import { Cart } from './components/Cart';
import { Toast } from './components/Toast';
import { OrderTracking } from './components/OrderTracking';
import { AccessoriesCatalog } from './components/AccessoriesCatalog';
import { OffersPage } from './components/OffersPage';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  gender: string;
  image_url: string;
  sizes: string[];
}

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error';
}

type PageView = 'home' | 'orders' | 'accessories' | 'offers';

function App() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [cartRefresh, setCartRefresh] = useState(0);
  const [filter, setFilter] = useState<'all' | 'men' | 'women'>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [currentPage, setCurrentPage] = useState<PageView>('home');

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (user) {
      loadCartCount();
    }
  }, [user, cartRefresh]);

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data);
    }
    setLoading(false);
  };

  const loadCartCount = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('cart_items')
      .select('quantity')
      .eq('user_id', user.id);

    if (!error && data) {
      const count = data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    }
  };

  const addToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleAddToCart = async (product: Product, size: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const { data: existingItem } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('product_id', product.id)
      .eq('size', size)
      .maybeSingle();

    if (existingItem) {
      await supabase
        .from('cart_items')
        .update({ quantity: existingItem.quantity + 1 })
        .eq('id', existingItem.id);
    } else {
      await supabase
        .from('cart_items')
        .insert({
          user_id: user.id,
          product_id: product.id,
          quantity: 1,
          size,
        });
    }

    addToast(`${product.name} added to cart!`, 'success');
    setCartRefresh(prev => prev + 1);
  };

  const filteredProducts = products.filter(p =>
    filter === 'all' || p.gender === filter
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentPage('home')}
              className="flex items-center gap-3 hover:opacity-80 transition"
            >
              <h1 className="text-2xl font-bold text-gray-900">easybuy</h1>
            </button>

            <nav className="hidden md:flex items-center gap-6">
              <button
                onClick={() => setCurrentPage('home')}
                className={`flex items-center gap-2 text-sm font-medium transition ${
                  currentPage === 'home' ? 'text-gray-900' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Home
              </button>
              <button
                onClick={() => setCurrentPage('accessories')}
                className={`flex items-center gap-2 text-sm font-medium transition ${
                  currentPage === 'accessories' ? 'text-gray-900' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Watch className="w-4 h-4" />
                Accessories
              </button>
              <button
                onClick={() => setCurrentPage('offers')}
                className={`flex items-center gap-2 text-sm font-medium transition ${
                  currentPage === 'offers' ? 'text-gray-900' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Tag className="w-4 h-4" />
                Offers
              </button>
              {user && (
                <button
                  onClick={() => setCurrentPage('orders')}
                  className={`flex items-center gap-2 text-sm font-medium transition ${
                    currentPage === 'orders' ? 'text-gray-900' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  My Orders
                </button>
              )}
            </nav>

            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <button
                    onClick={() => setShowCart(true)}
                    className="relative flex items-center gap-2 text-gray-700 hover:text-gray-900 transition"
                  >
                    <ShoppingCart className="w-6 h-6" />
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </button>
                  <div className="hidden sm:flex items-center gap-2">
                    <User className="w-5 h-5 text-gray-600" />
                    <span className="text-sm text-gray-700">
                      {user.email?.split('@')[0]}
                    </span>
                  </div>
                  <button
                    onClick={signOut}
                    className="text-gray-700 hover:text-gray-900 transition"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition font-medium"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {currentPage === 'home' && (
        <>
          <section className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6">Fashion Forward</h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8">Dress Your Dreams - Elevate Your Style</p>
              <button
                onClick={() => {
                  const element = document.getElementById('products-section');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-8 py-3 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition font-semibold"
              >
                Shop Collection
              </button>
            </div>
          </section>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" id="products-section">
            <div className="mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-8">Explore Our Collection</h2>
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-6 py-3 rounded-full font-medium transition ${
                    filter === 'all'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('men')}
                  className={`px-6 py-3 rounded-full font-medium transition ${
                    filter === 'men'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  Men's Collection
                </button>
                <button
                  onClick={() => setFilter('women')}
                  className={`px-6 py-3 rounded-full font-medium transition ${
                    filter === 'women'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  Women's Collection
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </main>
        </>
      )}

      {currentPage === 'orders' && <OrderTracking />}
      {currentPage === 'accessories' && <AccessoriesCatalog onAddToCart={handleAddToCart} />}
      {currentPage === 'offers' && <OffersPage onAddToCart={handleAddToCart} />}

      <div className="fixed bottom-4 right-4 space-y-2 z-30">
        {toasts.map((toast) => (
          <Toast key={toast.id} message={toast.message} type={toast.type} />
        ))}
      </div>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showCart && <Cart onClose={() => setShowCart(false)} refreshCart={cartRefresh} />}
    </div>
  );
}

export default App;

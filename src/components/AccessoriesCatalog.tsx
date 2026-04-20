import { useEffect, useState } from 'react';
import { ShoppingCart, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Accessory {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  stock_quantity: number;
}

interface AccessoriesCatalogProps {
  onAddToCart: (product: any, size: string) => void;
}

export function AccessoriesCatalog({ onAddToCart }: AccessoriesCatalogProps) {
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadAccessories();
  }, []);

  const loadAccessories = async () => {
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAccessories(data);
    }
    setLoading(false);
  };

  const categories = ['all', ...new Set(accessories.map(a => a.category))];

  const filteredAccessories = selectedCategory === 'all'
    ? accessories
    : accessories.filter(a => a.category === selectedCategory);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-center text-gray-600">Loading accessories...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Accessories Collection</h1>
        <p className="text-gray-600 mb-8">Complete your look with our premium accessories</p>

        <div className="flex items-center gap-3 flex-wrap">
          <Filter className="w-5 h-5 text-gray-600" />
          <div className="flex gap-2 flex-wrap">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  selectedCategory === category
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredAccessories.map((accessory) => (
          <div
            key={accessory.id}
            className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-gray-400 transition group"
          >
            <div className="relative h-72 overflow-hidden bg-gray-100">
              <img
                src={accessory.image_url}
                alt={accessory.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              {accessory.stock_quantity < 10 && accessory.stock_quantity > 0 && (
                <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">
                  Only {accessory.stock_quantity} left!
                </div>
              )}
              {accessory.stock_quantity === 0 && (
                <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                  Out of Stock
                </div>
              )}
              <div className="absolute top-2 left-2 bg-white text-gray-900 text-xs font-semibold px-3 py-1 rounded-full capitalize">
                {accessory.category}
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2">{accessory.name}</h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{accessory.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-900">₹{accessory.price}</span>
                <button
                  onClick={() => onAddToCart(
                    {
                      id: accessory.id,
                      name: accessory.name,
                      price: accessory.price,
                      image_url: accessory.image_url,
                      sizes: ['One Size']
                    },
                    'One Size'
                  )}
                  disabled={accessory.stock_quantity === 0}
                  className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAccessories.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No accessories found in this category.</p>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { ShoppingCart, Tag, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Offer {
  id: string;
  product_id: string;
  original_price: number;
  sale_price: number;
  discount_percentage: number;
  offer_title: string;
  valid_until: string | null;
  product: {
    id: string;
    name: string;
    description: string;
    image_url: string;
    sizes: string[];
  };
}

interface OffersPageProps {
  onAddToCart: (product: any, size: string) => void;
}

export function OffersPage({ onAddToCart }: OffersPageProps) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    const { data, error } = await supabase
      .from('offers')
      .select(`
        id,
        product_id,
        original_price,
        sale_price,
        discount_percentage,
        offer_title,
        valid_until,
        product:products(id, name, description, image_url, sizes)
      `)
      .order('discount_percentage', { ascending: false });

    if (!error && data) {
      setOffers(data as Offer[]);
      const initialSizes: { [key: string]: string } = {};
      data.forEach((offer) => {
        if (offer.product && offer.product.sizes && offer.product.sizes.length > 0) {
          initialSizes[offer.product_id] = offer.product.sizes[0];
        }
      });
      setSelectedSizes(initialSizes);
    }
    setLoading(false);
  };

  const isOfferValid = (validUntil: string | null) => {
    if (!validUntil) return true;
    return new Date(validUntil) > new Date();
  };

  const getDaysRemaining = (validUntil: string | null) => {
    if (!validUntil) return null;
    const now = new Date();
    const end = new Date(validUntil);
    const days = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-center text-gray-600">Loading offers...</p>
      </div>
    );
  }

  const validOffers = offers.filter(offer => isOfferValid(offer.valid_until));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          <Tag className="w-8 h-8 text-red-600" />
          <h1 className="text-4xl font-bold text-gray-900">Special Offers</h1>
        </div>
        <p className="text-gray-600">Grab these amazing deals before they expire!</p>
      </div>

      {validOffers.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <Tag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Offers</h2>
          <p className="text-gray-600">Check back soon for exciting deals!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {validOffers.map((offer) => {
            const daysRemaining = getDaysRemaining(offer.valid_until);
            const selectedSize = selectedSizes[offer.product_id] || (offer.product.sizes?.[0] || 'M');

            return (
              <div
                key={offer.id}
                className="bg-white rounded-xl overflow-hidden border-2 border-red-500 hover:shadow-2xl transition group relative"
              >
                <div className="absolute top-3 right-3 z-10">
                  <div className="bg-red-600 text-white px-3 py-1.5 rounded-full font-bold text-lg shadow-lg">
                    {offer.discount_percentage}% OFF
                  </div>
                </div>

                {daysRemaining !== null && daysRemaining <= 3 && (
                  <div className="absolute top-3 left-3 z-10">
                    <div className="bg-yellow-500 text-white px-3 py-1.5 rounded-full font-semibold text-xs flex items-center gap-1 shadow-lg">
                      <Clock className="w-3 h-3" />
                      {daysRemaining === 0 ? 'Last Day!' : `${daysRemaining} Days Left`}
                    </div>
                  </div>
                )}

                <div className="relative h-72 overflow-hidden bg-gray-100">
                  <img
                    src={offer.product.image_url}
                    alt={offer.product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>

                <div className="p-5">
                  <div className="mb-3">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{offer.product.name}</h3>
                    <p className="text-sm text-red-600 font-semibold">{offer.offer_title}</p>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{offer.product.description}</p>

                  {offer.product.sizes && offer.product.sizes.length > 0 && (
                    <div className="mb-4">
                      <label className="text-xs font-medium text-gray-700 mb-2 block">Size</label>
                      <div className="flex flex-wrap gap-2">
                        {offer.product.sizes.map((size) => (
                          <button
                            key={size}
                            onClick={() => setSelectedSizes({ ...selectedSizes, [offer.product_id]: size })}
                            className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition ${
                              selectedSize === size
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-900 border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-gray-500 line-through">₹{offer.original_price}</p>
                      <p className="text-2xl font-bold text-red-600">₹{offer.sale_price}</p>
                      <p className="text-xs text-green-600 font-semibold">
                        You save ₹{offer.original_price - offer.sale_price}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      onAddToCart(
                        {
                          ...offer.product,
                          price: offer.sale_price,
                        },
                        selectedSize
                      )
                    }
                    className="w-full flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition font-semibold"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

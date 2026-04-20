import { CheckCircle, X } from 'lucide-react';

interface OrderSuccessProps {
  orderTotal: number;
  onClose: () => void;
}

export function OrderSuccess({ orderTotal, onClose }: OrderSuccessProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-8 relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 flex justify-center">
          <CheckCircle className="w-16 h-16 text-green-500" />
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h2>
        <p className="text-gray-600 mb-6">
          Your order has been successfully placed. You'll receive a confirmation email shortly.
        </p>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600 mb-1">Order Total</p>
          <p className="text-2xl font-bold text-gray-900">₹{orderTotal}</p>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
          <p className="text-sm text-blue-900">
            Cash on Delivery selected. Please be ready to pay on delivery.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 transition font-semibold"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';

export default function ProductCard({ product }) {
  const addToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const cart = JSON.parse(localStorage.getItem('petvet_cart') || '[]');
    const existingIndex = cart.findIndex((item) => item.productId === product.id);

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
      });
    }

    localStorage.setItem('petvet_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));
    alert('Added to cart!');
  };

  return (
    <Link href={`/products?view=${product.id}`}>
      <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer h-full flex flex-col">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=500';
            }}
          />
          <div className="absolute top-2 left-2">
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              product.category === 'pets'
                ? 'bg-green-100 text-green-700'
                : 'bg-blue-100 text-blue-700'
            }`}>
              {product.category === 'pets' ? '🐾 Pet' : '🛍️ Accessory'}
            </span>
          </div>
          {product.featured && (
            <div className="absolute top-2 right-2">
              <span className="px-2 py-1 bg-orange-500 text-white rounded-full text-xs font-semibold">
                ⭐ Featured
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold text-gray-800 text-lg mb-1 line-clamp-1 group-hover:text-green-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-gray-500 text-sm mb-2 line-clamp-2 flex-1">
            {product.description}
          </p>

          <div className="flex items-center text-sm text-gray-400 mb-2">
            <span>📍 {product.location}</span>
            <span className="mx-2">•</span>
            <span>📦 {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
          </div>

          <div className="flex items-center justify-between mt-auto">
            <span className="text-xl font-bold text-green-600">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <button
              onClick={addToCart}
              className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700 transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
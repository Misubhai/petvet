'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { getProductById } from '@/lib/localDataService';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const data = await getProductById(params.id);
      if (data) {
        setProduct(data);
      } else {
        router.push('/products');
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
      router.push('/products');
    }
    setLoading(false);
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('petvet_cart') || '[]');
    const existingIndex = cart.findIndex((item) => item.productId === product.id);

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity,
      });
    }

    localStorage.setItem('petvet_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));
    alert(`${quantity} item(s) added to cart!`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">😞</div>
        <p className="text-gray-500 text-lg">Product not found</p>
        <Link href="/products" className="text-green-600 hover:underline mt-4 inline-block">← Back to Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-green-600">Home</Link><span className="mx-2">/</span>
        <Link href="/products" className="hover:text-green-600">Products</Link><span className="mx-2">/</span>
        <span className="text-gray-800">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <img src={product.image} alt={product.name} className="w-full h-96 object-cover"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=500'; }} />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${product.category === 'pets' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
              {product.category === 'pets' ? '🐾 Pet' : '🛍️ Accessory'}
            </span>
            {product.featured && <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">⭐ Featured</span>}
          </div>

          <h1 className="text-3xl font-bold text-gray-800 mb-4">{product.name}</h1>
          <div className="text-4xl font-bold text-green-600 mb-6">₹{product.price?.toLocaleString('en-IN')}</div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Category</p><p className="font-semibold capitalize">{product.category}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Subcategory</p><p className="font-semibold capitalize">{product.subcategory || 'N/A'}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Condition</p><p className="font-semibold capitalize">{product.condition}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Stock</p><p className="font-semibold">{product.stock > 0 ? <span className="text-green-600">{product.stock} available</span> : <span className="text-red-600">Out of stock</span>}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Location</p><p className="font-semibold">📍 {product.location}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Seller</p><p className="font-semibold">{product.sellerName}</p></div>
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 hover:bg-gray-100">-</button>
                <span className="px-4 py-2 font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-4 py-2 hover:bg-gray-100">+</button>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            {product.stock > 0 ? (
              <button onClick={addToCart} className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700">🛒 Add to Cart</button>
            ) : (
              <div className="flex-1 bg-gray-300 text-gray-500 py-3 rounded-lg font-semibold text-center">Out of Stock</div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8"><Link href="/products" className="text-green-600 hover:underline">← Back to Products</Link></div>
    </div>
  );
}
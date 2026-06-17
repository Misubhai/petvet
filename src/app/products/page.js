'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { getProducts, getProductById } from '@/lib/localDataService';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = searchParams.get('category') || '';
  const initialQuery = searchParams.get('q') || '';
  const viewId = searchParams.get('view') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('newest');
  const [viewProduct, setViewProduct] = useState(null);

  useEffect(() => {
    if (viewId) {
      fetchProduct(viewId);
    } else {
      fetchProducts();
    }
  }, [category, viewId]);

  const fetchProduct = async (id) => {
    setLoading(true);
    try {
      const data = await getProductById(id);
      setViewProduct(data);
    } catch (error) {
      console.error('Failed to fetch product:', error);
    }
    setLoading(false);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getProducts(category || null, searchQuery || null);
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  // Product Detail View
  if (viewId && viewProduct) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-sm text-gray-500 mb-6">
          <button onClick={() => { router.push('/products'); }} className="hover:text-green-600">← Back to Products</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <img src={viewProduct.image} alt={viewProduct.name} className="w-full h-96 object-cover"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=500'; }} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${viewProduct.category === 'pets' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                {viewProduct.category === 'pets' ? '🐾 Pet' : '🛍️ Accessory'}
              </span>
              {viewProduct.featured && <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">⭐ Featured</span>}
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{viewProduct.name}</h1>
            <div className="text-4xl font-bold text-green-600 mb-6">₹{viewProduct.price?.toLocaleString('en-IN')}</div>
            <div className="mb-6"><h3 className="text-lg font-semibold text-gray-700 mb-2">Description</h3><p className="text-gray-600">{viewProduct.description}</p></div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Category</p><p className="font-semibold capitalize">{viewProduct.category}</p></div>
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Subcategory</p><p className="font-semibold capitalize">{viewProduct.subcategory || 'N/A'}</p></div>
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Condition</p><p className="font-semibold capitalize">{viewProduct.condition}</p></div>
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Seller</p><p className="font-semibold">{viewProduct.sellerName}</p></div>
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm text-gray-500">Stock</p>
                <p className="font-semibold">{viewProduct.stock > 0 ? <span className="text-green-600">{viewProduct.stock} available</span> : <span className="text-red-600">Out of stock</span>}</p>
              </div>
            </div>
            <button onClick={() => {
              const cart = JSON.parse(localStorage.getItem('petvet_cart') || '[]');
              const existingIndex = cart.findIndex((item) => item.productId === viewProduct.id);
              if (existingIndex >= 0) cart[existingIndex].quantity += 1;
              else cart.push({ productId: viewProduct.id, productName: viewProduct.name, price: viewProduct.price, image: viewProduct.image, quantity: 1 });
              localStorage.setItem('petvet_cart', JSON.stringify(cart));
              window.dispatchEvent(new Event('cart-updated'));
              alert('Added to cart!');
            }} className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700">🛒 Add to Cart</button>
          </div>
        </div>
      </div>
    );
  }

  // Products List View
  const filteredProducts = products.filter((product) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return product.name.toLowerCase().includes(q) || (product.description && product.description.toLowerCase().includes(q));
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          {category === 'pets' ? '🐾 Pets' : category === 'accessories' ? '🛍️ Accessories' : 'All Products'}
        </h1>
        <p className="text-gray-500 mt-1">{sortedProducts.length} products found</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="flex">
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search products..." className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
              <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-r-lg hover:bg-green-700 transition-colors">🔍 Search</button>
            </div>
          </form>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="">All Categories</option>
            <option value="pets">Pets</option>
            <option value="accessories">Accessories</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16"><div className="text-4xl mb-4">⏳</div><p className="text-gray-500">Loading products...</p></div>
      ) : sortedProducts.length === 0 ? (
        <div className="text-center py-16"><div className="text-4xl mb-4">🔍</div><p className="text-gray-500 text-lg">No products found</p><p className="text-gray-400">Try adjusting your search or filters</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
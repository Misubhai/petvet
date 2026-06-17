'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { getProductsBySeller, deleteProduct, updateProduct } from '@/lib/localDataService';

export default function MyListingsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    if (user) fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const data = await getProductsBySeller(user.uid);
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts(products.filter((p) => p.id !== id));
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setEditForm({ name: product.name, price: product.price, stock: product.stock, description: product.description });
  };

  const handleSave = async (id) => {
    try {
      await updateProduct(id, editForm);
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error('Failed to update product:', error);
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <p className="text-gray-500 text-lg mb-4">Please login to view your listings</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Login</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">📦 My Listings</h1>
        <Link href="/sell" className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors">+ New Listing</Link>
      </div>

      {loading ? (
        <div className="text-center py-16"><div className="text-4xl mb-4">⏳</div><p className="text-gray-500">Loading...</p></div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-gray-500 text-lg mb-4">No listings yet</p>
          <Link href="/sell" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Create Your First Listing</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm p-4">
              {editingId === product.id ? (
                <div className="space-y-4">
                  <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })} className="px-4 py-2 border border-gray-300 rounded-lg" placeholder="Price" />
                    <input type="number" value={editForm.stock} onChange={(e) => setEditForm({ ...editForm, stock: Number(e.target.value) })} className="px-4 py-2 border border-gray-300 rounded-lg" placeholder="Stock" />
                  </div>
                  <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg" rows={2} />
                  <div className="flex gap-2">
                    <button onClick={() => handleSave(product.id)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700">Save</button>
                    <button onClick={() => setEditingId(null)} className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-400">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-lg" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=200'; }} />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{product.name}</h3>
                    <p className="text-green-600 font-bold">₹{product.price?.toLocaleString('en-IN')}</p>
                    <p className="text-sm text-gray-500">Stock: {product.stock}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(product)} className="text-blue-600 hover:text-blue-700 text-sm font-medium px-3 py-1 border border-blue-600 rounded-lg">Edit</button>
                    <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-700 text-sm font-medium px-3 py-1 border border-red-600 rounded-lg">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
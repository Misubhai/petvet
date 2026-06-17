'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { getOrders } from '@/lib/localDataService';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const data = await getOrders(user.uid);
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <p className="text-gray-500 text-lg mb-4">Please login to view orders</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Login</Link>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recent';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">📦 My Orders</h1>

      {loading ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-500">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-gray-500 text-lg mb-4">No orders yet</p>
          <Link href="/products" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {[...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500">Order ID: <span className="font-mono">{order.id}</span></p>
                  <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold mt-2 sm:mt-0 self-start ${getStatusColor(order.status)}`}>{order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}</span>
              </div>
              <div className="space-y-3 mb-4">
                {(order.items || []).map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <img src={item.image} alt={item.productName} className="w-16 h-16 object-cover rounded-lg" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=200'; }} />
                    <div className="flex-1">
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-gray-500">₹{item.price?.toLocaleString('en-IN')} x {item.quantity}</p>
                    </div>
                    <p className="font-semibold">₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 flex justify-between">
                <span className="text-sm text-gray-500">Payment: {order.paymentMethod === 'cod' ? '💵 COD' : '💳 Online'}</span>
                <span className="font-bold text-green-600">Total: ₹{order.total?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
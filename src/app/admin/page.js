'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { getAllUsers, getProducts, getOrders, subscribeToUsers, updateUserRole, deleteProduct, updateOrderStatus } from '@/lib/localDataService';

export default function AdminPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ users: 0, products: 0, orders: 0, revenue: 0 });
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUsers, setNewUsers] = useState([]);
  const [showNewUserAlert, setShowNewUserAlert] = useState(false);
  const prevUserCount = useRef(0);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAllData();
      // Subscribe to users (initial fetch via subscribeToUsers)
      const unsubUsers = subscribeToUsers((updatedUsers) => {
        const oldCount = prevUserCount.current;

        // Detect new signups (users added since last fetch)
        if (oldCount > 0 && updatedUsers.length > oldCount) {
          const newOnes = updatedUsers.slice(0, updatedUsers.length - oldCount);
          setNewUsers((prev) => [...newOnes, ...prev].slice(0, 10));
          setShowNewUserAlert(true);
          setTimeout(() => setShowNewUserAlert(false), 5000);
        }

        prevUserCount.current = updatedUsers.length;
        setUsers(updatedUsers);
        setStats((prev) => ({ ...prev, users: updatedUsers.length }));
      });

      return () => {
        unsubUsers();
      };
    }
  }, [user]);

  const fetchAllData = async () => {
    try {
      const [usersData, productsData, ordersData] = await Promise.all([
        getAllUsers(),
        getProducts(),
        getOrders(),
      ]);
      prevUserCount.current = usersData.length;
      setUsers(usersData);
      setProducts(productsData);
      setOrders(ordersData);
      setStats({
        users: usersData.length,
        products: productsData.length,
        orders: ordersData.length,
        revenue: ordersData.reduce((sum, o) => sum + (o.total || 0), 0),
      });
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
    setLoading(false);
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await deleteProduct(id);
    setProducts(products.filter((p) => p.id !== id));
    setStats((prev) => ({ ...prev, products: prev.products - 1 }));
  };

  const handleUpdateOrderStatus = async (id, status) => {
    await updateOrderStatus(id, status);
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleToggleUserRole = async (uid, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`Change this user's role from "${currentRole}" to "${newRole}"?`)) return;
    await updateUserRole(uid, newRole);
    setUsers(users.map((u) => (u.id === uid || u.uid === uid ? { ...u, role: newRole } : u)));
  };

  const handleMakeSeller = async (uid, currentRole) => {
    const newRole = currentRole === 'seller' ? 'user' : 'seller';
    await updateUserRole(uid, newRole);
    setUsers(users.map((u) => (u.id === uid || u.uid === uid ? { ...u, role: newRole } : u)));
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <p className="text-gray-500 text-lg mb-4">Admin access required</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Login as Admin</Link>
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

  const getUid = (u) => u.uid || u.id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">⚙️ Admin Panel</h1>

      {/* New User Alert Banner */}
      {showNewUserAlert && newUsers.length > 0 && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-800 font-semibold text-lg">
                🎉 New user{newUsers.length > 1 ? 's' : ''} just signed up!
              </p>
              <div className="mt-2 space-y-1">
                {newUsers.slice(0, 3).map((nu) => (
                  <p key={nu.id || nu.uid} className="text-blue-700 text-sm">
                    👤 {nu.name || 'Unknown'} — {nu.email || 'No email'}
                  </p>
                ))}
                {newUsers.length > 3 && (
                  <p className="text-blue-500 text-sm">+{newUsers.length - 3} more...</p>
                )}
              </div>
            </div>
            <button
              onClick={() => {
                setShowNewUserAlert(false);
                setActiveTab('users');
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              View All Users
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-8 overflow-x-auto">
        {['dashboard', 'users', 'products', 'orders'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${activeTab === tab ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab === 'users' && newUsers.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                {newUsers.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16"><div className="text-4xl mb-4">⏳</div><p className="text-gray-500">Loading...</p></div>
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-sm p-6"><div className="text-3xl mb-2">👥</div><div className="text-2xl font-bold text-gray-800">{stats.users}</div><div className="text-gray-500 text-sm">Total Users</div></div>
                <div className="bg-white rounded-xl shadow-sm p-6"><div className="text-3xl mb-2">📦</div><div className="text-2xl font-bold text-gray-800">{stats.products}</div><div className="text-gray-500 text-sm">Total Products</div></div>
                <div className="bg-white rounded-xl shadow-sm p-6"><div className="text-3xl mb-2">🛒</div><div className="text-2xl font-bold text-gray-800">{stats.orders}</div><div className="text-gray-500 text-sm">Total Orders</div></div>
                <div className="bg-white rounded-xl shadow-sm p-6"><div className="text-3xl mb-2">💰</div><div className="text-2xl font-bold text-green-600">₹{stats.revenue.toLocaleString('en-IN')}</div><div className="text-gray-500 text-sm">Total Revenue</div></div>
              </div>

              {/* Recent Signups */}
              {newUsers.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">🆕 Recent Signups</h2>
                  <div className="space-y-3">
                    {newUsers.map((nu) => (
                      <div key={nu.id || nu.uid} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                        {nu.avatar ? (
                          <img src={nu.avatar} alt="" className="w-10 h-10 rounded-full" />
                        ) : (
                          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                            {nu.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{nu.name} <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded-full ml-2">NEW</span></p>
                          <p className="text-sm text-gray-500">{nu.email}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${nu.role === 'admin' ? 'bg-purple-100 text-purple-700' : nu.role === 'seller' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                          {nu.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'users' && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((u) => {
                    const uid = getUid(u);
                    const isOwner = u.email === 'allisonmasih687@gmail.com';
                    const isNew = newUsers.some((nu) => (nu.id || nu.uid) === uid);
                    return (
                      <tr key={uid} className={`hover:bg-gray-50 ${isNew ? 'bg-green-50' : ''}`}>
                        <td className="px-6 py-4 font-medium">
                          {u.name} {isOwner && '👑'} {isNew && <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded-full ml-1">NEW</span>}
                        </td>
                        <td className="px-6 py-4 text-gray-500">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : u.role === 'seller' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          <button onClick={() => handleToggleUserRole(uid, u.role)} disabled={isOwner} className={`text-xs font-medium px-3 py-1 rounded-lg border ${isOwner ? 'text-gray-400 border-gray-200 cursor-not-allowed' : 'text-purple-600 border-purple-600 hover:bg-purple-50'}`}>
                            {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                          </button>
                          <button onClick={() => handleMakeSeller(uid, u.role)} className="text-xs font-medium px-3 py-1 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50">
                            {u.role === 'seller' ? 'Remove Seller' : 'Make Seller'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seller</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium">{p.name}</td>
                      <td className="px-6 py-4 capitalize">{p.category}</td>
                      <td className="px-6 py-4">₹{p.price?.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-4">{p.stock}</td>
                      <td className="px-6 py-4 text-gray-500">{p.sellerName}</td>
                      <td className="px-6 py-4"><button onClick={() => handleDeleteProduct(p.id)} className="text-red-600 hover:text-red-700 text-sm font-medium">Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              {[...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).map((order) => (
                <div key={order.id} className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                    <div>
                      <p className="font-mono text-sm text-gray-500">Order: {order.id}</p>
                      <p className="text-sm text-gray-500">By: {order.userName} | {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'Recent'}</p>
                    </div>
                    <div className="flex items-center gap-3 mt-2 sm:mt-0">
                      <select value={order.status} onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)} className={`px-3 py-1 rounded-full text-xs font-semibold border-0 ${getStatusColor(order.status)}`}>
                        <option value="pending">Pending</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <span className="font-bold text-green-600">₹{order.total?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {(order.items || []).map((item, i) => (
                      <span key={i}>{item.productName} x{item.quantity}{i < order.items.length - 1 ? ', ' : ''}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
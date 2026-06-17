'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { updateUserProfile } from '@/lib/localDataService';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', location: user?.location || '' });
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <p className="text-gray-500 text-lg mb-4">Please login to view your profile</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Login</Link>
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUserProfile(user.uid, form);
      updateUser(form);
      setEditing(false);
    } catch (error) {
      alert('Failed to update profile');
    }
    setSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">👤 My Profile</h1>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4 mb-6">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full" />
          ) : (
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-3xl font-bold text-green-600">
              {user.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
          )}
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : user.role === 'seller' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
              {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div><label className="text-sm text-gray-500">Email</label><p className="font-medium text-gray-800">{user.email}</p></div>

          {editing ? (
            <>
              <div><label className="text-sm text-gray-500">Name</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-1" /></div>
              <div><label className="text-sm text-gray-500">Phone</label><input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-1" /></div>
              <div><label className="text-sm text-gray-500">Location</label><input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-1" /></div>
            </>
          ) : (
            <>
              <div><label className="text-sm text-gray-500">Phone</label><p className="font-medium text-gray-800">{user.phone || 'Not provided'}</p></div>
              <div><label className="text-sm text-gray-500">Location</label><p className="font-medium text-gray-800">{user.location || 'Not provided'}</p></div>
            </>
          )}

          <div className="pt-4 flex gap-3">
            {editing ? (
              <>
                <button onClick={handleSave} disabled={saving} className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">{saving ? 'Saving...' : 'Save Changes'}</button>
                <button onClick={() => setEditing(false)} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors">Cancel</button>
              </>
            ) : (
              <button onClick={() => setEditing(true)} className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors">Edit Profile</button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <Link href="/orders" className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow flex items-center gap-3"><span className="text-2xl">📦</span><span className="font-semibold text-gray-800">My Orders</span></Link>
        {(user.role === 'seller' || user.role === 'admin') && (
          <Link href="/my-listings" className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow flex items-center gap-3"><span className="text-2xl">🏷️</span><span className="font-semibold text-gray-800">My Listings</span></Link>
        )}
      </div>
    </div>
  );
}
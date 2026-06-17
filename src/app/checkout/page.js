'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { addOrder } from '@/lib/localDataService';

export default function CheckoutPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '', pincode: '', paymentMethod: 'cod' });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, name: user.name || '', phone: user.phone || '' }));
    }
    const savedCart = JSON.parse(localStorage.getItem('petvet_cart') || '[]');
    setCart(savedCart);
    setLoading(false);
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <p className="text-gray-500 text-lg mb-4">Please login to checkout</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Login</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h1>
        <p className="text-gray-500 mb-2">Order ID: <span className="font-mono font-bold">{orderId}</span></p>
        <p className="text-gray-500 mb-8">Thank you for your purchase!</p>
        <div className="flex gap-4 justify-center">
          <Link href="/orders" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors">View My Orders</Link>
          <Link href="/products" className="border border-green-600 text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  if (loading || cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <p className="text-gray-500 text-lg mb-4">{loading ? 'Loading...' : 'Your cart is empty'}</p>
        {!loading && <Link href="/products" className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block">Browse Products</Link>}
      </div>
    );
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const order = await addOrder({
        userId: user.uid,
        userName: user.name,
        items: cart.map((item) => ({ productId: item.productId, productName: item.productName, price: item.price, quantity: item.quantity, image: item.image })),
        total,
        shippingAddress: { name: form.name, phone: form.phone, address: form.address, city: form.city, pincode: form.pincode },
        paymentMethod: form.paymentMethod,
      });
      setOrderId(order.id);
      localStorage.removeItem('petvet_cart');
      window.dispatchEvent(new Event('cart-updated'));
      setSuccess(true);
    } catch (error) {
      alert('Failed to place order. Please try again.');
    }
    setPlacing(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">📋 Checkout</h1>
      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Shipping Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label><input type="text" name="name" value={form.name} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label><input type="tel" name="phone" value={form.phone} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Address</label><textarea name="address" value={form.address} onChange={handleChange} required rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">City</label><input type="text" name="city" value={form.city} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label><input type="text" name="pincode" value={form.pincode} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Method</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"><input type="radio" name="paymentMethod" value="cod" checked={form.paymentMethod === 'cod'} onChange={handleChange} className="text-green-600" /><span>💵 Cash on Delivery (COD)</span></label>
                <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"><input type="radio" name="paymentMethod" value="online" checked={form.paymentMethod === 'online'} onChange={handleChange} className="text-green-600" /><span>💳 Online Payment (Simulated)</span></label>
              </div>
            </div>
          </div>
          <div>
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm"><span className="text-gray-600 truncate flex-1 mr-2">{item.productName} x {item.quantity}</span><span className="font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span></div>
                ))}
              </div>
              <hr className="my-4" />
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>₹{total.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span className="text-green-600">Free</span></div>
                <hr />
                <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="text-green-600">₹{total.toLocaleString('en-IN')}</span></div>
              </div>
              <button type="submit" disabled={placing} className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">{placing ? '⏳ Placing Order...' : '✅ Place Order'}</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
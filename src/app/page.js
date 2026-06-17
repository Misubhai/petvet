'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getFeaturedProducts, getProducts } from '@/lib/localDataService';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [latestPets, setLatestPets] = useState([]);
  const [latestAccessories, setLatestAccessories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [featured, pets, accessories] = await Promise.all([
          getFeaturedProducts(),
          getProducts('pets'),
          getProducts('accessories'),
        ]);
        setFeaturedProducts(featured);
        setLatestPets(pets.slice(0, 4));
        setLatestAccessories(accessories.slice(0, 4));
      } catch (error) {
        console.error('Failed to fetch home data:', error);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-400 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Find Your Perfect
                <span className="text-orange-300"> Furry Friend</span>
              </h1>
              <p className="text-lg mb-8 text-green-100">
                Buy and sell pets and pet accessories on PetVet.
                Find puppies, kittens, and all the accessories you need.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/products?category=pets"
                  className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-100 transition-colors text-center"
                >
                  🐾 Browse Pets
                </Link>
                <Link
                  href="/products?category=accessories"
                  className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition-colors text-center"
                >
                  🛍️ Shop Accessories
                </Link>
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="text-9xl">🐕</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-8 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-green-600">🐾</div>
              <div className="text-2xl font-bold text-gray-800 mt-1">100+</div>
              <div className="text-gray-500 text-sm">Pets Available</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600">🛍️</div>
              <div className="text-2xl font-bold text-gray-800 mt-1">500+</div>
              <div className="text-gray-500 text-sm">Accessories</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600">👥</div>
              <div className="text-2xl font-bold text-gray-800 mt-1">1000+</div>
              <div className="text-gray-500 text-sm">Happy Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600">⭐</div>
              <div className="text-2xl font-bold text-gray-800 mt-1">4.8</div>
              <div className="text-gray-500 text-sm">Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-500">Loading products...</p>
        </div>
      ) : (
        <>
          {featuredProducts.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">Featured Products</h2>
                  <p className="text-gray-500 mt-1">Handpicked just for you</p>
                </div>
                <Link href="/products" className="text-green-600 hover:text-green-700 font-semibold">
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {latestPets.length > 0 && (
            <section className="bg-green-50 py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-800">🐾 Latest Pets</h2>
                    <p className="text-gray-500 mt-1">Adopt your new best friend</p>
                  </div>
                  <Link href="/products?category=pets" className="text-green-600 hover:text-green-700 font-semibold">
                    View All →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {latestPets.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {latestAccessories.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">🛍️ Top Accessories</h2>
                  <p className="text-gray-500 mt-1">Everything your pet needs</p>
                </div>
                <Link href="/products?category=accessories" className="text-green-600 hover:text-green-700 font-semibold">
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {latestAccessories.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* CTA Section */}
      <section className="bg-orange-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Start Selling Today!</h2>
          <p className="text-lg mb-8 text-orange-100">
            Have a pet or accessory to sell? List it on PetVet and reach thousands of pet lovers.
          </p>
          <Link
            href="/sell"
            className="bg-white text-orange-500 px-8 py-3 rounded-lg font-semibold hover:bg-orange-100 transition-colors inline-block"
          >
            📦 List Your Product
          </Link>
        </div>
      </section>
    </div>
  );
}
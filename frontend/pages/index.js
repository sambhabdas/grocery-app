import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';

export default function Home() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const weeklyDeals = [
    {
      id: 1,
      name: "Organic Bananas",
      price: 9.99,
      originalPrice: 12.99,
      image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&h=300&fit=crop",
      discount: 20,
      category: "Fruits"
    },
    {
      id: 2,
      name: "Fresh Strawberries",
      price: 7.99,
      originalPrice: 9.99,
      image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&h=300&fit=crop",
      discount: 15,
      category: "Fruits"
    },
    {
      id: 3,
      name: "Organic Avocados",
      price: 11.99,
      originalPrice: 14.99,
      image: "https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=500&h=300&fit=crop",
      discount: 25,
      category: "Vegetables"
    },
    {
      id: 4,
      name: "Fresh Oranges",
      price: 6.99,
      originalPrice: 8.99,
      image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500&h=300&fit=crop",
      discount: 22,
      category: "Fruits"
    },
    {
      id: 5,
      name: "Organic Spinach",
      price: 4.99,
      originalPrice: 6.99,
      image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&h=300&fit=crop",
      discount: 28,
      category: "Vegetables"
    },
    {
      id: 6,
      name: "Fresh Apples",
      price: 5.99,
      originalPrice: 7.99,
      image: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&h=300&fit=crop",
      discount: 25,
      category: "Fruits"
    }
  ];

  const categories = [
    { name: 'Fruits', icon: '🍎', color: 'bg-red-50' },
    { name: 'Vegetables', icon: '🥬', color: 'bg-green-50' },
    { name: 'Dairy', icon: '🥛', color: 'bg-blue-50' },
    { name: 'Meat', icon: '🥩', color: 'bg-red-100' },
    { name: 'Beverages', icon: '🥤', color: 'bg-purple-50' },
    { name: 'Snacks', icon: '🍿', color: 'bg-yellow-50' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Head>
        <title>FreshHarvest Market - Online Grocery Shopping</title>
        <meta name="description" content="FreshHarvest Market - Your one-stop shop for fresh groceries delivered to your doorstep." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className={`relative overflow-hidden rounded-2xl mb-12 animate-slideUp glass`}>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90 z-10" />
          <div className="relative z-20 p-12 text-white">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight gradient-text">
                Fresh Groceries Delivered to Your Doorstep
              </h1>
              <p className="text-lg md:text-xl mb-8 text-white/90">
                Quality you can trust, convenience you deserve. Shop fresh produce, dairy, meat, and more.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link 
                  href="/shop"
                  className="btn-primary glow"
                >
                  Shop Now
                </Link>
                <Link 
                  href="/shop?category=fruits"
                  className="btn-outline border-white text-white hover:bg-white hover:text-primary glow"
                >
                  View Fruits
                </Link>
                <Link 
                  href="/shop?category=vegetables"
                  className="btn-outline border-white text-white hover:bg-white hover:text-primary glow"
                >
                  View Vegetables
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Links */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center gradient-text">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <Link 
                key={category.name} 
                href={`/shop?category=${category.name.toLowerCase()}`}
                className={`${category.color} rounded-xl p-6 text-center group hover-card tech-border animate-fadeIn`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform duration-300">
                  {category.icon}
                </div>
                <h3 className="font-semibold text-text group-hover:text-primary transition-colors duration-300">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </section>

        {/* Weekly Deals */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold gradient-text">Weekly Deals</h2>
            <Link 
              href="/shop?deals=true"
              className="text-primary hover:text-secondary font-medium transition-colors duration-200"
            >
              View All Deals →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklyDeals.map((product) => (
              <div key={product.id} className="product-card hover-card">
                <div className="product-card-image">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <span className="badge badge-accent glow">
                      -{product.discount}%
                    </span>
                  </div>
                </div>
                <div className="product-card-content">
                  <span className="text-sm text-gray-500 mb-1 block">{product.category}</span>
                  <h3 className="product-card-title">{product.name}</h3>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="product-card-original-price">${product.originalPrice.toFixed(2)}</span>
                      <span className="product-card-price ml-2">${product.price.toFixed(2)}</span>
                    </div>
                    <button className="btn-primary py-1.5 px-3 text-sm glow">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center gradient-text">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                text: "The freshest produce I've ever received! The delivery was prompt and everything was perfectly packaged.",
                author: "Sarah Johnson",
                role: "Regular Customer",
                rating: 5
              },
              {
                text: "Amazing quality and service. I've been shopping here for months and never been disappointed.",
                author: "Michael Chen",
                role: "Loyal Customer",
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="card p-6 animate-fadeIn glass hover-card" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="flex items-center mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-text">{testimonial.author}</h3>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                  <div className="flex items-center">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <svg
                        key={i}
                        className="w-5 h-5 text-yellow-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
} 
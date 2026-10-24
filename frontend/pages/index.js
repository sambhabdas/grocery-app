import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export default function Home() {
  const [isVisible, setIsVisible] = useState(false);
  const { ready, categories, visibleProducts } = useStore();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const featured = visibleProducts.filter((product) => product.featured);
  const weeklyDeals = (featured.length ? featured : visibleProducts.filter((product) => product.discount > 0)).slice(0, 6);
  const openAisles = categories.filter((category) => category.active).slice(0, 2);

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Head>
        <title>Fresh Harvest Market - Online Grocery Shopping</title>
        <meta name="description" content="Fresh Harvest Market - Your one-stop shop for fresh groceries delivered to your doorstep." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className={`relative overflow-hidden rounded-2xl mb-12 animate-slideUp glass`}>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90 z-10" />
          <div className="relative z-20 p-12 text-white">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                Farm to doorstep
              </p>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-white">
                Fresh Groceries Delivered to Your Doorstep
              </h1>
              <p className="text-sm md:text-base mb-6 text-white/90">
                Start with fruit and vegetables that are in stock today. Pick an aisle, or browse the whole harvest.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link 
                  href="/shop"
                  className="btn-primary glow text-sm px-4 py-1.5"
                >
                  Shop Now
                </Link>
                {openAisles.map((category) => (
                  <Link
                    key={category.id}
                    href={`/shop?category=${category.id}`}
                    className="btn-outline border-white text-white hover:bg-white hover:text-primary glow text-sm px-4 py-1.5"
                  >
                    View {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Quick Links */}
        <section className="mb-16">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">Browse the market</p>
            <h2 className="text-2xl md:text-3xl font-bold gradient-text">Shop by Category</h2>
            <p className="mt-3 text-sm md:text-base text-gray-600">
              Open aisles are ready to order. Closed ones stay marked until they are stocked.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {(ready ? categories : []).map((category, index) => {
              const cardClass = `${category.color} relative rounded-xl px-3.5 py-3 pt-6 text-center group border shadow-sm animate-fadeIn ${
                category.active
                  ? 'border-primary/15 transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-md hover:border-primary/35'
                  : 'border-dashed border-primary/25'
              }`;
              const inner = (
                <>
                  <span className={`absolute top-1.5 right-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    category.active ? 'bg-primary text-white' : 'bg-white/90 text-primary/70'
                  }`}>
                    {category.active ? 'In stock' : 'Soon'}
                  </span>
                  <div className={`text-[1.7rem] leading-none mb-1.5 transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${category.active ? 'group-hover:scale-105' : ''}`}>
                    {category.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-text transition-colors duration-500 ease-out group-hover:text-primary">
                    {category.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-600 leading-snug">{category.blurb}</p>
                </>
              );

              if (!category.active) {
                return (
                  <div
                    key={category.name}
                    className={cardClass}
                    style={{ animationDelay: `${index * 100}ms` }}
                    aria-disabled="true"
                  >
                    {inner}
                  </div>
                );
              }

              return (
                <Link
                  key={category.name}
                  href={`/shop?category=${category.id}`}
                  className={cardClass}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {inner}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Weekly Deals */}
        <section className="mb-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">Limited this week</p>
              <h2 className="text-2xl md:text-3xl font-bold gradient-text">Weekly Deals</h2>
              <p className="mt-2 text-sm text-gray-600">Markdowns on produce while it is at its best.</p>
            </div>
            <Link 
              href="/shop"
              className="shrink-0 text-primary hover:text-secondary font-medium transition-colors duration-200"
            >
              Shop all produce →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklyDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section>
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">From regular shoppers</p>
            <h2 className="text-2xl md:text-3xl font-bold gradient-text">What Our Customers Say</h2>
          </div>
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
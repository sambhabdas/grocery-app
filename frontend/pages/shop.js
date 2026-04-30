import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';

const products = [
  // Fruits (25 items)
  {
    id: 1,
    name: "Organic Bananas",
    price: 9.99,
    originalPrice: 12.99,
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&h=300&fit=crop",
    discount: 20,
    category: "fruits",
    description: "Fresh organic bananas, perfect for smoothies and snacks."
  },
  {
    id: 2,
    name: "Fresh Strawberries",
    price: 7.99,
    originalPrice: 9.99,
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&h=300&fit=crop",
    discount: 15,
    category: "fruits",
    description: "Sweet and juicy strawberries, hand-picked at peak ripeness."
  },
  {
    id: 3,
    name: "Fresh Oranges",
    price: 6.99,
    originalPrice: 8.99,
    image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500&h=300&fit=crop",
    discount: 22,
    category: "fruits",
    description: "Juicy oranges, rich in vitamin C and perfect for juicing."
  },
  {
    id: 4,
    name: "Fresh Apples",
    price: 5.99,
    originalPrice: 7.99,
    image: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&h=300&fit=crop",
    discount: 25,
    category: "fruits",
    description: "Crisp and sweet apples, great for snacking and baking."
  },
  {
    id: 5,
    name: "Fresh Grapes",
    price: 8.99,
    originalPrice: 11.99,
    image: "https://images.unsplash.com/photo-1515778767550-42d4b373f2f1?w=500&h=300&fit=crop",
    discount: 25,
    category: "fruits",
    description: "Sweet and juicy grapes, perfect for snacking and wine making."
  },
  {
    id: 6,
    name: "Fresh Mangoes",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "fruits",
    description: "Sweet and tropical mangoes, perfect for smoothies and desserts."
  },
  {
    id: 13,
    name: "Fresh Pineapples",
    price: 5.99,
    originalPrice: 7.99,
    image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=500&h=300&fit=crop",
    discount: 25,
    category: "fruits",
    description: "Sweet and tangy pineapples, perfect for tropical dishes."
  },
  {
    id: 14,
    name: "Fresh Watermelons",
    price: 12.99,
    originalPrice: 15.99,
    image: "https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=500&h=300&fit=crop",
    discount: 18,
    category: "fruits",
    description: "Juicy and refreshing watermelons, perfect for summer."
  },
  {
    id: 15,
    name: "Fresh Pears",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1543253687-c931c8e01820?w=500&h=300&fit=crop",
    discount: 28,
    category: "fruits",
    description: "Sweet and crisp pears, great for snacking and salads."
  },
  {
    id: 16,
    name: "Fresh Peaches",
    price: 5.99,
    originalPrice: 7.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 25,
    category: "fruits",
    description: "Juicy and sweet peaches, perfect for desserts."
  },
  {
    id: 17,
    name: "Fresh Plums",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "fruits",
    description: "Sweet and tart plums, great for snacking."
  },
  {
    id: 18,
    name: "Fresh Cherries",
    price: 8.99,
    originalPrice: 11.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 25,
    category: "fruits",
    description: "Sweet and juicy cherries, perfect for desserts."
  },
  {
    id: 19,
    name: "Fresh Blueberries",
    price: 6.99,
    originalPrice: 8.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 22,
    category: "fruits",
    description: "Sweet and antioxidant-rich blueberries."
  },
  {
    id: 20,
    name: "Fresh Raspberries",
    price: 7.99,
    originalPrice: 9.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 20,
    category: "fruits",
    description: "Sweet and tart raspberries, perfect for desserts."
  },
  {
    id: 21,
    name: "Fresh Blackberries",
    price: 6.99,
    originalPrice: 8.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 22,
    category: "fruits",
    description: "Sweet and juicy blackberries, great for snacking."
  },
  {
    id: 22,
    name: "Fresh Kiwis",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "fruits",
    description: "Sweet and tangy kiwis, rich in vitamin C."
  },
  {
    id: 23,
    name: "Fresh Pomegranates",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "fruits",
    description: "Sweet and juicy pomegranates, perfect for salads."
  },
  {
    id: 24,
    name: "Fresh Figs",
    price: 5.99,
    originalPrice: 7.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 25,
    category: "fruits",
    description: "Sweet and unique figs, great for desserts."
  },
  {
    id: 25,
    name: "Fresh Dragon Fruit",
    price: 6.99,
    originalPrice: 8.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 22,
    category: "fruits",
    description: "Exotic and refreshing dragon fruit."
  },

  // Vegetables (25 items)
  {
    id: 7,
    name: "Organic Avocados",
    price: 11.99,
    originalPrice: 14.99,
    image: "https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=500&h=300&fit=crop",
    discount: 25,
    category: "vegetables",
    description: "Creamy organic avocados, perfect for guacamole and salads."
  },
  {
    id: 8,
    name: "Organic Spinach",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh organic spinach, packed with nutrients and perfect for salads."
  },
  {
    id: 9,
    name: "Fresh Tomatoes",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1546094091431-8a8e4c9c4b1c?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Juicy and ripe tomatoes, perfect for salads and cooking."
  },
  {
    id: 10,
    name: "Fresh Carrots",
    price: 2.99,
    originalPrice: 4.99,
    image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500&h=300&fit=crop",
    discount: 40,
    category: "vegetables",
    description: "Sweet and crunchy carrots, great for snacking and cooking."
  },
  {
    id: 11,
    name: "Fresh Broccoli",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh and nutritious broccoli, perfect for stir-fries and salads."
  },
  {
    id: 12,
    name: "Fresh Bell Peppers",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Colorful and crisp bell peppers, great for cooking and salads."
  },
  {
    id: 26,
    name: "Fresh Cucumbers",
    price: 2.99,
    originalPrice: 4.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 40,
    category: "vegetables",
    description: "Crisp and refreshing cucumbers, perfect for salads."
  },
  {
    id: 27,
    name: "Fresh Zucchini",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh zucchini, great for grilling and stir-fries."
  },
  {
    id: 28,
    name: "Fresh Eggplant",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh eggplant, perfect for Mediterranean dishes."
  },
  {
    id: 29,
    name: "Fresh Cauliflower",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh cauliflower, great for roasting and rice alternatives."
  },
  {
    id: 30,
    name: "Fresh Brussels Sprouts",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh Brussels sprouts, perfect for roasting."
  },
  {
    id: 31,
    name: "Fresh Asparagus",
    price: 5.99,
    originalPrice: 7.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 25,
    category: "vegetables",
    description: "Fresh asparagus, great for grilling and roasting."
  },
  {
    id: 32,
    name: "Fresh Green Beans",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh green beans, perfect for stir-fries and salads."
  },
  {
    id: 33,
    name: "Fresh Sweet Potatoes",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh sweet potatoes, great for roasting and baking."
  },
  {
    id: 34,
    name: "Fresh Butternut Squash",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh butternut squash, perfect for soups and roasting."
  },
  {
    id: 35,
    name: "Fresh Kale",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh kale, packed with nutrients and perfect for salads."
  },
  {
    id: 36,
    name: "Fresh Arugula",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh arugula, great for salads and pizza toppings."
  },
  {
    id: 37,
    name: "Fresh Radishes",
    price: 2.99,
    originalPrice: 4.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 40,
    category: "vegetables",
    description: "Fresh radishes, perfect for salads and garnishes."
  },
  {
    id: 38,
    name: "Fresh Beets",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh beets, great for roasting and salads."
  },
  {
    id: 39,
    name: "Fresh Turnips",
    price: 2.99,
    originalPrice: 4.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 40,
    category: "vegetables",
    description: "Fresh turnips, perfect for roasting and soups."
  },
  {
    id: 40,
    name: "Fresh Parsnips",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh parsnips, great for roasting and purees."
  },
  {
    id: 41,
    name: "Fresh Leeks",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh leeks, perfect for soups and stews."
  },
  {
    id: 42,
    name: "Fresh Fennel",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh fennel, great for salads and roasting."
  },
  {
    id: 43,
    name: "Fresh Artichokes",
    price: 5.99,
    originalPrice: 7.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 25,
    category: "vegetables",
    description: "Fresh artichokes, perfect for steaming and dipping."
  },
  {
    id: 44,
    name: "Fresh Bok Choy",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh bok choy, great for stir-fries and soups."
  },
  {
    id: 45,
    name: "Fresh Swiss Chard",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh Swiss chard, perfect for sautés and salads."
  },
  {
    id: 46,
    name: "Fresh Collard Greens",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh collard greens, great for traditional dishes."
  },
  {
    id: 47,
    name: "Fresh Mustard Greens",
    price: 3.99,
    originalPrice: 5.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 33,
    category: "vegetables",
    description: "Fresh mustard greens, perfect for sautés and salads."
  },
  {
    id: 48,
    name: "Fresh Watercress",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh watercress, great for salads and garnishes."
  },
  {
    id: 49,
    name: "Fresh Endive",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh endive, perfect for salads and appetizers."
  },
  {
    id: 50,
    name: "Fresh Radicchio",
    price: 4.99,
    originalPrice: 6.99,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&h=300&fit=crop",
    discount: 28,
    category: "vegetables",
    description: "Fresh radicchio, great for salads and grilling."
  }
];

export default function Shop() {
  const router = useRouter();
  const { category } = router.query;
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (category) {
      const filtered = products.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
    setIsLoading(false);
  }, [category]);

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Shop - FreshHarvest Market</title>
        <meta name="description" content="Shop fresh fruits and vegetables at FreshHarvest Market" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {/* Category Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 gradient-text">
            {category ? `${category.charAt(0).toUpperCase() + category.slice(1)}` : 'All Products'}
          </h1>
          <div className="flex gap-4">
            <Link 
              href="/shop"
              className={`btn-outline ${!category ? 'bg-primary text-white' : ''}`}
            >
              All
            </Link>
            <Link 
              href="/shop?category=fruits"
              className={`btn-outline ${category === 'fruits' ? 'bg-primary text-white' : ''}`}
            >
              Fruits
            </Link>
            <Link 
              href="/shop?category=vegetables"
              className={`btn-outline ${category === 'vegetables' ? 'bg-primary text-white' : ''}`}
            >
              Vegetables
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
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
                  <span className="text-sm text-gray-500 mb-1 block capitalize">{product.category}</span>
                  <h3 className="product-card-title">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{product.description}</p>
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
        )}
      </main>
    </div>
  );
} 
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useCart } from '../context/CartContext';
import { useSession, signOut } from 'next-auth/react';

export default function Header() {
  const router = useRouter();
  const { data: session } = useSession();
  const { cart } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className={`fixed w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-md' : 'bg-white'
    }`}>
      <nav className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="relative w-8 h-8">
              <Image
                src="/logo.png"
                alt="FreshHarvest Logo"
                fill
                className="object-contain"
              />
            </div>
            <span className="text-xl font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              FreshHarvest
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              href="/shop"
              className={`nav-link text-sm font-medium ${router.pathname === '/shop' ? 'text-primary' : 'text-gray-600 hover:text-primary'}`}
            >
              Shop
            </Link>
            {session ? (
              <>
                <Link 
                  href="/account"
                  className={`nav-link text-sm font-medium ${router.pathname === '/account' ? 'text-primary' : 'text-gray-600 hover:text-primary'}`}
                >
                  Account
                </Link>
                {session.user.role === 'admin' && (
                  <Link 
                    href="/admin"
                    className={`nav-link text-sm font-medium ${router.pathname === '/admin' ? 'text-primary' : 'text-gray-600 hover:text-primary'}`}
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={() => signOut()}
                  className="nav-link text-sm font-medium text-gray-600 hover:text-primary"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link 
                  href="/auth/signin"
                  className={`nav-link text-sm font-medium ${router.pathname === '/auth/signin' ? 'text-primary' : 'text-gray-600 hover:text-primary'}`}
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/signup"
                  className="btn-primary text-sm font-medium py-2 px-4 rounded-full"
                >
                  Sign Up
                </Link>
              </>
            )}
            <Link 
              href="/cart"
              className="relative p-2 hover:bg-gray-50 rounded-full transition-colors duration-200"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-5 w-5 text-gray-600" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" 
                />
              </svg>
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full h-4 w-4 flex items-center justify-center animate-fadeIn">
                  {cartItemsCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-5 w-5 text-gray-600" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 6h16M4 12h16M4 18h16" 
              />
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className={`md:hidden mt-3 space-y-2 transition-all duration-300 ${
          isMenuOpen ? 'opacity-100 max-h-96' : 'opacity-0 max-h-0 overflow-hidden'
        }`}>
          <Link 
            href="/shop"
            className="block py-2 text-sm font-medium text-gray-600 hover:text-primary"
          >
            Shop
          </Link>
          {session ? (
            <>
              <Link 
                href="/account"
                className="block py-2 text-sm font-medium text-gray-600 hover:text-primary"
              >
                Account
              </Link>
              {session.user.role === 'admin' && (
                <Link 
                  href="/admin"
                  className="block py-2 text-sm font-medium text-gray-600 hover:text-primary"
                >
                  Admin
                </Link>
              )}
              <button
                onClick={() => signOut()}
                className="block w-full text-left py-2 text-sm font-medium text-gray-600 hover:text-primary"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link 
                href="/auth/signin"
                className="block py-2 text-sm font-medium text-gray-600 hover:text-primary"
              >
                Sign In
              </Link>
              <Link 
                href="/auth/signup"
                className="btn-primary block text-center py-2 text-sm font-medium rounded-full"
              >
                Sign Up
              </Link>
            </>
          )}
          <Link 
            href="/cart"
            className="block py-2 text-sm font-medium text-gray-600 hover:text-primary"
          >
            Cart ({cartItemsCount})
          </Link>
        </div>
      </nav>
    </header>
  );
} 
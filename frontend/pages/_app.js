import { SessionProvider } from 'next-auth/react';
import { CartProvider } from '../context/CartContext';
import Header from '../components/Header';
import '../styles/globals.css';

function MyApp({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session}>
      <CartProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
            <Component {...pageProps} />
          </main>
        </div>
      </CartProvider>
    </SessionProvider>
  );
}

export default MyApp; 
/**
 * @file Layout.jsx
 * @description Public website layout shell: renders splash loader, promo modal, custom cursor, Navbar, Suspense-wrapped route Outlet, Footer, ScrollToTop, and chatbot.
 */
import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, Suspense } from 'react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import CustomCursor from './CustomCursor.jsx';
import FirstVisitLoader from './FirstVisitLoader.jsx';
import FlashCardModal from './FlashCardModal.jsx';
import ScrollToTop from './ScrollToTop.jsx';
import TradeMitraChatbot from './TradeMitraChatbot.jsx';
import Loader from './Loader.jsx';
import BackButton from './BackButton.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    // Auto-focus first editable field when navigating to any form page
    const isFormPage =
      pathname.includes('inquiry') ||
      pathname.includes('partner') ||
      pathname.includes('contact') ||
      pathname.includes('login') ||
      pathname.includes('register');

    if (isFormPage) {
      const timer = setTimeout(() => {
        const firstField = document.querySelector(
          'main form input:not([type=hidden]):not([disabled]), main form textarea:not([disabled]), main form select:not([disabled])'
        );
        if (firstField && document.activeElement !== firstField) {
          firstField.focus();
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <FirstVisitLoader />
      <FlashCardModal />
      <CustomCursor />
      <Navbar />

      <main className="flex-1">
        {!isHome && (
          <div className="border-b border-line/50 bg-paper/95 dark:border-white/10 dark:bg-[#0d1611]/95">
            <div className="container-x py-2.5 flex items-center">
              <BackButton fallbackTo="/" label="Back" variant="public" />
            </div>
          </div>
        )}
        <Suspense fallback={<div className="py-20"><Loader /></div>}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
      <ScrollToTop />
      <TradeMitraChatbot />
    </div>
  );
}


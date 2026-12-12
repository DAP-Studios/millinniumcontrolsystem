import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  Menu,
  X,
} from 'lucide-react';

import { useData } from '../context/DataContext';
import ScrollBrand from './ScrollBrand';

export default function Header() {
  const location = useLocation();
  return (
    <HeaderContent
      key={`${location.pathname}${location.search}`}
    />
  );
}

function HeaderContent() {
  const location = useLocation();
  const { categories } = useData();
  const isHome = location.pathname === '/';
  const isProductsRoute = location.pathname.startsWith('/products');

  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [heroMode, setHeroMode] = useState(isHome);
  const [isScrolled, setIsScrolled] = useState(!isHome);

  const headerRef = useRef(null);
  const logoRef = useRef(null);
  const slotRef = useRef(null);
  const navRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const frameRef = useRef(0);
  const sourceRef = useRef(null);
  const thresholdRef = useRef(240);

  const closeMenu = () => {
    setMenuOpen(false);
    setProductsOpen(false);
  };

  const activeClass = (path) =>
    location.pathname === path ? 'is-active' : '';

  useEffect(() => {
    document.body.classList.toggle('nav-lock', menuOpen);

    if (menuOpen) {
      lastFocusedRef.current = document.activeElement;
      window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    } else if (lastFocusedRef.current) {
      lastFocusedRef.current.focus();
      lastFocusedRef.current = null;
    }

    return () => document.body.classList.remove('nav-lock');
  }, [menuOpen]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape' && menuOpen) closeMenu();

      if (event.key === 'Tab' && menuOpen && navRef.current) {
        const focusable = navRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  useEffect(() => {
    if (!isHome) {
      if (logoRef.current) logoRef.current.style.opacity = '0';
      return undefined;
    }

    const measure = () => {
      const anchor = document.getElementById('hero-brand-anchor');
      if (!anchor) return;

      const sourceRect = anchor.getBoundingClientRect();
      const slotRect = slotRef.current?.getBoundingClientRect();

      if (!sourceRect.width || !sourceRect.height) return;

      const originalDocTop = sourceRect.top + window.scrollY;
      sourceRef.current = {
        left: sourceRect.left,
        top: originalDocTop,
        width: sourceRect.width,
        height: sourceRect.height,
      };

      if (slotRect) {
        thresholdRef.current = Math.max(
          140,
          Math.min(380, originalDocTop - Math.max(76, slotRect.top))
        );
      }
    };

    const update = () => {
      frameRef.current = 0;
      if (!isHome) return;

      const scrollY = window.scrollY;
      const progress = Math.min(
        1,
        Math.max(0, scrollY / thresholdRef.current)
      );
      const eased = progress * progress * (3 - 2 * progress);

      if (headerRef.current) {
        headerRef.current.style.setProperty('--logo-progress', eased.toFixed(4));
        headerRef.current.style.setProperty('--header-progress', eased.toFixed(4));
      }

      const source = sourceRef.current;
      const logo = logoRef.current;
      const slot = slotRef.current?.getBoundingClientRect();

      if (source && logo && slot) {
        const baselineLeft = source.left;
        const baselineTop = source.top - scrollY;
        const scale = Math.max(0.12, slot.width / source.width);

        const translateX = (slot.left - baselineLeft) * eased;
        const translateY = (slot.top - baselineTop) * eased;
        const currentScale = 1 + (scale - 1) * eased;

        logo.style.opacity = '1';
        logo.style.width = `${source.width}px`;
        logo.style.height = `${source.height}px`;
        logo.style.left = `${baselineLeft}px`;
        logo.style.top = `${baselineTop}px`;
        logo.style.transform =
          `translate3d(${translateX}px, ${translateY}px, 0) scale3d(${currentScale}, ${currentScale}, 1)`;
      }

      setHeroMode(progress < 0.76);
      setIsScrolled(progress > 0.04);
    };

    const scheduleUpdate = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(update);
    };

    const handleResize = () => {
      measure();
      scheduleUpdate();
    };

    const handleLoad = () => {
      measure();
      scheduleUpdate();
    };

    measure();
    update();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize);
    window.addEventListener('load', handleLoad);

    const anchor = document.getElementById('hero-brand-anchor');
    const observer = anchor ? new ResizeObserver(measure) : null;
    if (anchor) observer.observe(anchor);
    if (document.fonts) {
      document.fonts.ready.then(() => {
        measure();
        scheduleUpdate();
      });
    }

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('load', handleLoad);
      observer?.disconnect();
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, [isHome]);

  const headerClass = [
    'site-header',
    isScrolled ? 'is-scrolled' : '',
    isHome ? 'is-home' : '',
    isHome && heroMode ? 'is-hero-mode' : '',
    menuOpen ? 'is-menu-open' : '',
  ].join(' ');

  return (
    <header ref={headerRef} className={headerClass}>
      <div className="site-shell site-header__main">
        <ScrollBrand
          onClick={closeMenu}
          isHome={isHome}
          logoRef={logoRef}
          slotRef={slotRef}
        />

        {menuOpen && (
          <button
            type="button"
            className="site-nav__backdrop"
            onClick={closeMenu}
            aria-label="Close navigation"
          />
        )}

        <nav
          ref={navRef}
          id="primary-navigation"
          className={`site-nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
          role={menuOpen ? 'dialog' : undefined}
          aria-modal={menuOpen ? 'true' : undefined}
        >
          <div className="site-nav__mobile-head">
            <span>Navigation</span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation"
            >
              <X size={24} />
            </button>
          </div>

          <Link to="/" onClick={closeMenu} className={`site-nav__link ${activeClass('/')}`}>
            Home
          </Link>

          <div className={`site-nav__group ${isProductsRoute ? 'is-active' : ''}`}>
            <div className="site-nav__product-trigger">
              <Link to="/products" onClick={closeMenu} className="site-nav__link">
                Products
              </Link>
              <button
                type="button"
                className="site-nav__chevron"
                onClick={() => setProductsOpen((open) => !open)}
                aria-expanded={productsOpen}
                aria-controls="header-product-categories"
                aria-label="Toggle product categories"
              >
                <ChevronDown size={15} />
              </button>
            </div>

            <div
              id="header-product-categories"
              className={`site-mega-menu ${productsOpen ? 'is-open' : ''}`}
            >
              <div className="site-mega-menu__intro">
                <span className="site-kicker">Product portfolio</span>
                <strong>Built for the factory floor.</strong>
                <p>Control, motion, drive and interface technology for reliable production.</p>
                <Link to="/products" onClick={closeMenu}>
                  Explore all products <ArrowUpRight size={14} />
                </Link>
              </div>
              <div className="site-mega-menu__links">
                {categories.slice(0, 8).map((category) => (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.id}`}
                    onClick={closeMenu}
                  >
                    <span>{category.name}</span>
                    <ArrowUpRight size={13} />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link to="/about" onClick={closeMenu} className={`site-nav__link ${activeClass('/about')}`}>
            About
          </Link>

          <Link to="/contact" onClick={closeMenu} className={`site-nav__link ${activeClass('/contact')}`}>
            Contact
          </Link>

          <a
            href="/brochures/goc_goc35_catalogue-pdf.pdf"
            download="Millennium-Control-System-Catalogue.pdf"
            className="site-nav__drawer-download"
          >
            <Download size={17} />
            Download catalogue
          </a>

          <Link to="/contact" onClick={closeMenu} className="site-nav__mobile-cta">
            Talk to an engineer
            <ArrowUpRight size={17} />
          </Link>
        </nav>

        <div className="site-header__actions">
          <a
            href="/brochures/goc_goc35_catalogue-pdf.pdf"
            download="Millennium-Control-System-Catalogue.pdf"
            className="site-header__download"
          >
            <Download size={15} />
            Catalogue
          </a>
          <Link to="/contact" className="site-header__cta">
            Talk to an engineer
            <ArrowUpRight size={16} />
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            className="site-header__menu"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          >
            <span className="site-header__menu-label">MENU</span>
            {menuOpen ? <X size={24} /> : <Menu size={26} />}
          </button>
        </div>
      </div>
      <div className="site-header__progress" aria-hidden="true" />
    </header>
  );
}

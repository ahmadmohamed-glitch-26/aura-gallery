'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Icons } from './ui/Icons';

export default function Navigation({ children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => pathname === path;

  const handleLogout = async () => {
    await logout();
    router.push('/auth');
  };

  const navLinks = [
    { name: 'Gallery', path: '/gallery' },
    { name: 'Artists', path: '/artists' },
    { name: 'Auctions', path: '/auctions' },
    { name: 'Custom Orders', path: '/custom-orders' },
    { name: 'About Us', path: '/about' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-charcoal text-platinum selection:bg-gold selection:text-charcoal">
      {/* Top Header Bar */}
      <header className="border-b border-emerald-card/30 bg-charcoal/90 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo Brand */}
          <Link href="/" className="flex items-center space-x-2 group">
            <span className="text-2xl font-serif tracking-widest text-gold group-hover:text-gold-hover transition-colors font-medium">
              AURA <span className="font-sans text-xs tracking-widest text-silver-muted font-light ml-1">GALLERY</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={`text-sm tracking-widest transition-all duration-200 hover:text-gold ${
                  isActive(link.path) ? 'text-gold border-b border-gold/50 pb-1' : 'text-silver-muted'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* User Account Triggers */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <div className="flex items-center space-x-4">
                {/* Admin Page indicator */}
                {user.role === 'admin' && (
                  <Link 
                    href="/admin" 
                    className="flex items-center text-xs tracking-wider text-charcoal bg-gold px-3 py-1.5 rounded-full hover:bg-gold-hover transition-all font-semibold font-sans uppercase"
                  >
                    <Icons.Shield className="w-3.5 h-3.5 mr-1" />
                    Admin
                  </Link>
                )}

                {/* Logged User details */}
                <div className="flex flex-col items-end">
                  <span className="text-xs text-silver-muted uppercase tracking-widest">
                    {user.role}
                  </span>
                  <span className="text-sm font-medium font-serif text-platinum">
                    {user.name}
                  </span>
                </div>

                {/* Logout trigger */}
                <button
                  onClick={handleLogout}
                  className="p-2 border border-emerald-card/40 hover:border-gold hover:text-gold rounded-full transition-all"
                  title="Logout"
                >
                  <Icons.LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="flex items-center space-x-2 text-sm tracking-widest uppercase border border-gold hover:bg-gold hover:text-charcoal px-5 py-2.5 transition-all duration-300 font-medium"
              >
                <Icons.User className="w-4 h-4" />
                <span>EXHIBITION ENTRANCE</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Icon */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-silver-muted hover:text-gold"
            >
              {mobileMenuOpen ? <Icons.X className="w-6 h-6" /> : <Icons.Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-emerald-card/20 bg-charcoal-light py-6 px-6 space-y-4 transition-all duration-300">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-lg tracking-wider font-serif ${
                  isActive(link.path) ? 'text-gold' : 'text-silver-muted'
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-emerald-card/25 pt-4">
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Icons.User className="w-5 h-5 text-gold" />
                    <div>
                      <p className="text-sm text-platinum font-medium">{user.name}</p>
                      <p className="text-xs text-silver-muted uppercase tracking-widest">{user.role}</p>
                    </div>
                  </div>
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-sm text-center text-charcoal bg-gold py-2 rounded font-semibold uppercase tracking-wider"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left text-sm text-red-400 hover:text-red-300 py-1"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center border border-gold text-gold py-3 rounded text-sm tracking-widest uppercase font-medium"
                >
                  EXHIBITION ENTRANCE
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col">
        {children}
      </main>

      {/* Footer Design */}
      <footer className="border-t border-emerald-card/20 bg-charcoal-light py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-serif tracking-widest text-gold mb-4">AURA GALLERY</h3>
            <p className="text-sm text-silver-muted leading-relaxed max-w-sm">
              An exclusive fine art exhibition connecting discerning collectors with high-end, 1-of-1 masterpieces. Every transaction guarantees complete exclusivity.
            </p>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase text-platinum mb-4 font-semibold">Exhibition Hall</h4>
            <ul className="space-y-2 text-sm text-silver-muted">
              <li>Mon - Fri: 10:00 AM - 8:00 PM</li>
              <li>Sat - Sun: 11:00 AM - 6:00 PM</li>
              <li>Virtual Hall: Open 24/7</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase text-platinum mb-4 font-semibold">Contact & Socials</h4>
            <ul className="space-y-2 text-sm text-silver-muted">
              <li>concierge@auragallery.com</li>
              <li>+1 (800) AURA-ART</li>
              <li className="pt-2 flex space-x-4">
                <a href="#" className="hover:text-gold transition-colors text-xs tracking-wider">INSTAGRAM</a>
                <a href="#" className="hover:text-gold transition-colors text-xs tracking-wider">TWITTER</a>
                <a href="#" className="hover:text-gold transition-colors text-xs tracking-wider">PINTEREST</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-emerald-card/10 mt-10 pt-6 text-center text-xs text-silver-muted tracking-wide">
          © {new Date().getFullYear()} AURA GALLERY. ALL RIGHTS RESERVED. DEV & DESIGN: Google DeepMind.
        </div>
      </footer>
    </div>
  );
}

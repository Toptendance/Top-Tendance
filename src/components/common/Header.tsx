'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  User,
  LogOut,
  LayoutDashboard,
  Boxes,
  TrendingUp,
  CreditCard,
  ChevronDown,
  Radio
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { MobileMenu } from './MobileMenu';
import { supabase } from '@/utils/supabaseClient';

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // User Auth & Role State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const isStaff = userProfile?.role === 'manager' || userProfile?.role === 'cashier';

  useEffect(() => {
    async function getSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentUser(session.user);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setUserProfile(profile);
      }
    }
    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setCurrentUser(session.user);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setUserProfile(profile);
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close account dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAccountMenuOpen(false);
    router.push('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  if (pathname === '/live' || pathname?.startsWith('/live/')) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border transition-all">
        {/* Top notification bar */}
        <div className="bg-charcoal text-white text-[11px] sm:text-xs tracking-wider py-2 px-4 text-center font-medium">
          <p className="flex items-center justify-center gap-2">
            <span>Livraison offerte en Tunisie dès 200 TND</span>
            <span className="hidden sm:inline">&bull;</span>
            <span className="hidden sm:inline">Paiement à la livraison disponible</span>
          </p>
        </div>

        {/* Main Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Mobile Hamburger Button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 -ml-2 text-charcoal hover:text-charcoal-600 transition"
                aria-label="Ouvrir le menu de navigation"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Desktop Navigation Links (Left) */}
            <nav className="hidden lg:flex items-center gap-8">
              {!isStaff ? (
                <>
                  <Link
                    href="/women"
                    className="text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-charcoal-500 transition py-1 relative group"
                  >
                    Femme
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-charcoal transition-all duration-300 group-hover:w-full" />
                  </Link>
                  <Link
                    href="/kids"
                    className="text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-kids-peach transition py-1 relative group"
                  >
                    Enfant
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-kids-peach transition-all duration-300 group-hover:w-full" />
                  </Link>
                  <Link
                    href="/search?tag=new"
                    className="text-xs uppercase tracking-widest font-semibold text-charcoal-700 hover:text-charcoal transition py-1 relative group"
                  >
                    Nouveautés
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-charcoal transition-all duration-300 group-hover:w-full" />
                  </Link>
                  <Link
                    href="/search?tag=bestseller"
                    className="text-xs uppercase tracking-widest font-semibold text-charcoal-700 hover:text-charcoal transition py-1 relative group"
                  >
                    Bestsellers
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-charcoal transition-all duration-300 group-hover:w-full" />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/pos"
                    className="text-xs uppercase tracking-widest font-bold text-amber-900 bg-amber-50 hover:bg-amber-100/80 px-3 py-1.5 rounded-lg border border-amber-200/80 transition flex items-center gap-1.5"
                  >
                    <CreditCard size={14} className="text-amber-700" />
                    Caisse POS
                  </Link>
                  <Link
                    href="/live"
                    className="text-xs uppercase tracking-widest font-bold text-rose-700 bg-rose-50 hover:bg-rose-100/80 px-3 py-1.5 rounded-full border border-rose-200/80 shadow-xs shadow-rose-100 hover:shadow-rose-200 transition flex items-center gap-2 group"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                    </span>
                    Écran Live
                  </Link>
                  <Link
                    href="/inventory"
                    className="text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-charcoal-500 transition py-1 relative group"
                  >
                    Gestion Stock & Boutique
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-charcoal transition-all duration-300 group-hover:w-full" />
                  </Link>
                  <Link
                    href="/reports"
                    className="text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-charcoal-500 transition py-1 relative group"
                  >
                    Rapports & Ventes
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-charcoal transition-all duration-300 group-hover:w-full" />
                  </Link>
                </>
              )}
            </nav>

            {/* Brand Logo (Center) */}
            <div className="flex-1 lg:flex-initial text-center lg:text-left">
              <Link href="/" className="inline-block group focus:outline-hidden">
                <Image
                  src="/images/logo.jpg"
                  alt="Top Tendance"
                  width={140}
                  height={48}
                  className="h-10 sm:h-12 w-auto object-contain group-hover:opacity-90 transition"
                  priority
                />
              </Link>
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center gap-1 sm:gap-4">
              {/* Search Toggle */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 text-charcoal hover:text-charcoal-600 transition"
                aria-label="Recherche"
              >
                <Search className="w-5 h-5 stroke-[1.75]" />
              </button>

              {/* User Account / Staff Dropdown */}
              <div className="relative" ref={accountMenuRef}>
                <button
                  onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
                  className="p-2 text-charcoal hover:text-charcoal-600 transition flex items-center gap-1"
                  aria-label="Mon Compte / Administration"
                >
                  <User className="w-5 h-5 stroke-[1.75]" />
                  {currentUser && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 hidden sm:inline-block" />
                  )}
                </button>

                {isAccountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-border py-2 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* Header info */}
                    <div className="px-4 py-2 border-b border-border/60">
                      <p className="font-semibold text-charcoal truncate">
                        {userProfile?.full_name || currentUser?.email || 'Invité'}
                      </p>
                      <p className="text-[10px] text-charcoal-400 capitalize">
                        {userProfile?.role === 'manager'
                          ? '👑 Responsable Boutique'
                          : userProfile?.role === 'cashier'
                          ? '💼 Caissier'
                          : currentUser
                          ? 'Client'
                          : 'Non connecté'}
                      </p>
                    </div>

                    <div className="py-1">
                      {!currentUser ? (
                        <>
                          <Link
                            href="/login"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block px-4 py-2 hover:bg-cream text-charcoal font-medium transition"
                          >
                            Se connecter
                          </Link>
                          <Link
                            href="/register"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block px-4 py-2 hover:bg-cream text-charcoal transition"
                          >
                            Créer un compte
                          </Link>
                          <div className="border-t border-border/50 my-1" />
                          <Link
                            href="/pos"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-charcoal-600 transition"
                          >
                            <CreditCard size={14} /> Espace Caisse POS
                          </Link>
                        </>
                      ) : (
                        <>
                          {/* Client account link (Only for non-staff customers) */}
                          {!isStaff && (
                            <Link
                              href="/account"
                              onClick={() => setIsAccountMenuOpen(false)}
                              className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-charcoal font-medium transition"
                            >
                              <User size={14} /> Mon Espace Client
                            </Link>
                          )}

                          {/* Cashier or Manager quick links */}
                          {isStaff && (
                            <>
                              <Link
                                href="/pos"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-amber-50 text-amber-900 font-semibold transition"
                              >
                                <CreditCard size={14} className="text-amber-700" /> Caisse Enregistreuse (POS)
                              </Link>
                              <Link
                                href="/live"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-rose-50 text-rose-700 font-semibold transition"
                              >
                                <Radio size={14} className="text-rose-600 animate-pulse" /> Écran Live Countdown
                              </Link>
                              <div className="border-t border-border/50 my-1" />
                              <Link
                                href="/inventory"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-charcoal font-medium transition"
                              >
                                <Boxes size={14} /> Gestion Stock & Boutique
                              </Link>
                              <Link
                                href="/reports"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-charcoal font-medium transition"
                              >
                                <TrendingUp size={14} /> Rapports & Analytics
                              </Link>
                            </>
                          )}

                          <div className="border-t border-border/50 my-1" />
                          <button
                            onClick={handleLogout}
                            className="w-full text-left flex items-center gap-2 px-4 py-2 hover:bg-red-50 text-red-600 transition"
                          >
                            <LogOut size={14} /> Déconnexion
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Wishlist Link */}
              <Link
                href="/wishlist"
                className="p-2 text-charcoal hover:text-charcoal-600 transition relative"
                aria-label={`Mes favoris (${wishlistCount})`}
              >
                <Heart className="w-5 h-5 stroke-[1.75]" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-charcoal text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in-50">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="p-2 text-charcoal hover:text-charcoal-600 transition relative"
                aria-label={`Panier (${totalItems})`}
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-charcoal text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in-50">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-border bg-cream-50/90 backdrop-blur-sm px-4 py-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une robe en lin, cardigan bébé, blazer..."
                  autoFocus
                  className="w-full bg-white border border-border py-3 pl-11 pr-12 text-sm text-charcoal placeholder-charcoal-400 focus:outline-hidden focus:border-charcoal transition"
                />
                <Search className="absolute left-3.5 w-4 h-4 text-charcoal-400" />
                {searchQuery ? (
                  <button
                    type="submit"
                    className="absolute right-3 p-1 text-charcoal hover:text-charcoal-600"
                    aria-label="Lancer la recherche"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute right-3 p-1 text-charcoal-400 hover:text-charcoal"
                    aria-label="Fermer la recherche"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>
              <div className="flex items-center gap-2 mt-2 text-xs text-charcoal-500 overflow-x-auto py-1">
                <span className="font-medium shrink-0">Populaire :</span>
                {['Robe en lin', 'Barboteuse bébé', 'Cachemire', 'Ensemble bermuda'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      router.push(`/search?q=${encodeURIComponent(term)}`);
                      setIsSearchOpen(false);
                    }}
                    className="px-2.5 py-0.5 bg-white border border-border rounded-full hover:border-charcoal transition shrink-0"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}


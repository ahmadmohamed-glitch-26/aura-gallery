'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { apiRequest } from '../../../utils/api';
import Navigation from '../../../components/Navigation';
import { Icons } from '../../../components/ui/Icons';

export default function ArtistDetailPage({ params }) {
  const { user } = useAuth();
  const router = useRouter();
  const artistId = params.id;

  const [artist, setArtist] = useState(null);
  const [portfolio, setPortfolio] = useState({ available: [], sold: [], all: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tabs: 'available' or 'sold'
  const [activeTab, setActiveTab] = useState('available');

  // Custom order form state
  const [description, setDescription] = useState('');
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState('');
  const [orderError, setOrderError] = useState('');

  const fetchArtistProfile = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/artists/${artistId}`);
      if (data.success) {
        setArtist(data.artist);
        setPortfolio(data.portfolio);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch artist profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtistProfile();
  }, [artistId]);

  const handleCustomOrderSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      router.push('/auth');
      return;
    }

    if (user.role !== 'customer') {
      setOrderError('Only customer profiles can request custom commission orders.');
      return;
    }

    setOrderLoading(true);
    setOrderError('');
    setOrderSuccess('');

    try {
      const data = await apiRequest(`/artists/${artistId}/custom-order`, {
        method: 'POST',
        body: JSON.stringify({ description }),
      });

      if (data.success) {
        setOrderSuccess(data.message);
        setDescription('');
      }
    } catch (err) {
      setOrderError(err.message || 'Custom order submission failed.');
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading) {
    return (
      <Navigation>
        <div className="flex justify-center items-center h-screen bg-charcoal">
          <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Navigation>
    );
  }

  if (error || !artist) {
    return (
      <Navigation>
        <div className="max-w-xl mx-auto py-20 px-6 text-center">
          <div className="p-6 bg-red-950/20 border border-red-500/20 text-red-300 rounded mb-6 font-mono text-sm">
            {error || 'Artist profile could not be loaded.'}
          </div>
          <Link href="/artists" className="text-gold hover:underline tracking-widest uppercase text-xs">
            Return to artists directory
          </Link>
        </div>
      </Navigation>
    );
  }

  const activeArtworks = activeTab === 'available' ? portfolio.available : portfolio.sold;

  return (
    <Navigation>
      
      {/* 1. Cover and Header profile */}
      <section className="relative h-64 md:h-80 bg-charcoal border-b border-emerald-card/25 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25 filter blur-xs"
          style={{ backgroundImage: `url('${artist.cover_image || 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1200&q=80'}')` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal to-transparent"></div>
      </section>

      {/* 2. Portfolio content area */}
      <section className="max-w-7xl mx-auto px-6 pb-24 relative -mt-32 z-10">
        
        {/* Profile Card Header */}
        <div className="bg-charcoal-light border border-emerald-card/25 p-8 md:p-10 mb-12 shadow-2xl flex flex-col md:flex-row items-center md:items-start gap-8">
          
          <img
            src={artist.profile_image || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80'}
            alt={artist.name}
            className="w-32 h-32 md:w-40 md:h-40 object-cover border-2 border-gold/20 shadow-xl"
          />

          <div className="flex-grow text-center md:text-left space-y-4">
            <div>
              <h1 className="text-4xl font-serif text-platinum">{artist.name}</h1>
              <p className="text-xs text-gold uppercase tracking-widest font-mono mt-1">
                EXHIBITING ARTIST • SCORE: {artist.ranking_points} POINTS
              </p>
            </div>

            <p className="text-sm text-silver-muted leading-relaxed font-light font-sans max-w-3xl">
              {artist.bio || 'Exhibiting physical fine art canvases in the digital exhibition halls.'}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 pt-2 text-xs font-mono uppercase tracking-wider">
              <span className="text-gold flex items-center">
                <Icons.Star className="w-3.5 h-3.5 fill-gold stroke-gold mr-1" />
                {artist.average_rating || '5.0'} Rating
              </span>
              <span className="text-silver-muted">
                Custom Orders: <span className="text-gold-light">${parseFloat(artist.custom_order_price).toLocaleString()} Fixed</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Main Portfolio (Left) - Split 8 / 4 */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Tabs Selector */}
            <div className="flex border-b border-emerald-card/15">
              <button
                onClick={() => setActiveTab('available')}
                className={`py-4 px-6 text-xs uppercase tracking-widest font-semibold transition-all border-b-2 font-mono ${
                  activeTab === 'available'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-silver-muted hover:text-platinum'
                }`}
              >
                AVAILABLE MASTERPIECES ({portfolio.available.length})
              </button>
              <button
                onClick={() => setActiveTab('sold')}
                className={`py-4 px-6 text-xs uppercase tracking-widest font-semibold transition-all border-b-2 font-mono ${
                  activeTab === 'sold'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-silver-muted hover:text-platinum'
                }`}
              >
                SOLD ARCHIVE ({portfolio.sold.length})
              </button>
            </div>

            {/* Artworks List */}
            {activeArtworks.length === 0 ? (
              <div className="py-20 text-center text-silver-muted border border-emerald-card/15">
                No singular masterpieces in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {activeArtworks.map((artwork) => (
                  <div 
                    key={artwork.id}
                    className="bg-charcoal-light border border-emerald-card/25 group hover:border-gold/50 transition-all duration-500 overflow-hidden flex flex-col"
                  >
                    <Link href={`/gallery/${artwork.id}`} className="overflow-hidden block aspect-square relative bg-charcoal">
                      <img
                        src={artwork.image_url}
                        alt={artwork.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      {artwork.status === 'sold' && (
                        <div className="absolute inset-0 bg-charcoal/80 flex items-center justify-center">
                          <span className="border border-red-500 text-red-400 text-xs uppercase tracking-widest px-4 py-2 font-semibold">
                            SOLD SECURED
                          </span>
                        </div>
                      )}
                    </Link>
                    <div className="p-6 flex-grow flex flex-col justify-between">
                      <div>
                        <h3 className="text-base font-serif text-platinum group-hover:text-gold transition-colors truncate">
                          <Link href={`/gallery/${artwork.id}`}>
                            {artwork.title}
                          </Link>
                        </h3>
                        <p className="text-xs text-silver-muted mt-2 line-clamp-2">
                          {artwork.description}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-emerald-card/10 flex items-center justify-between">
                        <span className="text-sm font-semibold tracking-wider text-gold-light">
                          ${parseFloat(artwork.price).toLocaleString()}
                        </span>
                        <Link
                          href={`/gallery/${artwork.id}`}
                          className="text-[10px] uppercase tracking-widest text-silver-muted hover:text-gold font-mono"
                        >
                          INSPECT CANVAS
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Custom Order Box (Right) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-emerald-dark/15 border border-emerald-card/25 p-6 space-y-6">
              <div>
                <h3 className="text-lg font-serif text-platinum">Request Custom Commission</h3>
                <p className="text-xs text-silver-muted mt-1 leading-relaxed">
                  Have this artist paint a custom 1-of-1 physical masterpiece according to your personal vision.
                </p>
              </div>

              <div className="border-t border-b border-emerald-card/10 py-4 flex items-center justify-between">
                <span className="text-xs text-silver-muted uppercase tracking-widest font-mono">Predefined Price</span>
                <span className="text-lg font-bold text-gold font-sans">${parseFloat(artist.custom_order_price).toLocaleString()}</span>
              </div>

              {orderError && (
                <div className="p-3 bg-red-950/30 border border-red-500/30 text-red-300 text-xs font-mono rounded">
                  {orderError}
                </div>
              )}

              {orderSuccess && (
                <div className="p-3 bg-emerald-950/30 border border-gold/30 text-gold-light text-xs rounded">
                  {orderSuccess}
                </div>
              )}

              <form onSubmit={handleCustomOrderSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                    Describe your request
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe size, colors, theme, and key instructions..."
                    className="w-full h-32 bg-charcoal border border-emerald-card/45 focus:border-gold p-3 text-xs text-platinum outline-none rounded-none"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={orderLoading}
                  className="w-full py-3.5 gold-gradient hover:bg-gold-hover text-charcoal text-xs tracking-widest font-semibold uppercase transition-all"
                >
                  {orderLoading ? 'SENDING REQUEST...' : 'SUBMIT COMMISSION REQUEST'}
                </button>
              </form>
            </div>
          </div>

        </div>

      </section>

    </Navigation>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navigation from '../../components/Navigation';
import { apiRequest } from '../../utils/api';
import { Icons } from '../../components/ui/Icons';

export default function GalleryPage() {
  const [artworks, setArtworks] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [artistId, setArtistId] = useState('');

  // Debounced search / filter trigger
  const fetchFilteredArtworks = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (minPrice) queryParams.append('minPrice', minPrice);
      if (maxPrice) queryParams.append('maxPrice', maxPrice);
      if (artistId) queryParams.append('artistId', artistId);

      const endpoint = `/artworks?${queryParams.toString()}`;
      const data = await apiRequest(endpoint);
      if (data.success) {
        setArtworks(data.artworks);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch catalog.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch artists once for the filter selection dropdown
  const fetchArtists = async () => {
    try {
      const data = await apiRequest('/artists');
      if (data.success) {
        setArtists(data.artists);
      }
    } catch (err) {
      console.error('Error fetching artists for filter:', err);
    }
  };

  // Trigger search on inputs change
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchFilteredArtworks();
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [search, minPrice, maxPrice, artistId]);

  useEffect(() => {
    fetchArtists();
  }, []);

  const handleResetFilters = () => {
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setArtistId('');
  };

  return (
    <Navigation>
      <div className="max-w-7xl mx-auto px-6 py-16 flex-grow">
        
        {/* Page Title */}
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-gold font-mono">EXHIBITION HALLS</span>
          <h1 className="text-4xl md:text-5xl font-serif text-platinum mt-1 font-light">AVAILABLE MASTERPIECES</h1>
          <p className="text-xs text-silver-muted uppercase tracking-widest mt-2 max-w-md mx-auto leading-relaxed">
            Every piece is unique and one-of-a-kind. Purchased items are immediately retired from public bidding.
          </p>
        </div>

        {/* Filter Controls Widget */}
        <div className="bg-charcoal-light border border-emerald-card/25 p-6 mb-12 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Search Bar */}
            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                Search Title/Detail
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g. Starry Night..."
                  className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-4 py-2.5 pl-10 text-sm text-platinum outline-none rounded-none"
                />
                <Icons.Search className="w-4 h-4 text-silver-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Artist Filter Dropdown */}
            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                Exhibiting Artist
              </label>
              <select
                value={artistId}
                onChange={(e) => setArtistId(e.target.value)}
                className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-4 py-2.5 text-sm text-platinum outline-none rounded-none"
              >
                <option value="">All Artists</option>
                {artists.map((artist) => (
                  <option key={artist.id} value={artist.id}>
                    {artist.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Price */}
            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                Minimum Budget ($)
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min price"
                className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-4 py-2.5 text-sm text-platinum outline-none rounded-none"
              />
            </div>

            {/* Max Price */}
            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                Maximum Budget ($)
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max price"
                className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-4 py-2.5 text-sm text-platinum outline-none rounded-none"
              />
            </div>

          </div>

          {/* Reset Action */}
          <div className="flex justify-end pt-2 border-t border-emerald-card/10">
            <button
              onClick={handleResetFilters}
              className="text-[10px] uppercase tracking-widest text-silver-muted hover:text-gold transition-colors font-mono"
            >
              Clear filter configurations
            </button>
          </div>
        </div>

        {/* Catalog Grid Area */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-300 font-mono text-sm border border-red-500/20 bg-red-950/20">
            {error}
          </div>
        ) : artworks.length === 0 ? (
          <div className="text-center py-20 text-silver-muted border border-emerald-card/20">
            No matching singular masterpieces found in the active collection.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {artworks.map((artwork) => (
              <div 
                key={artwork.id} 
                className="bg-charcoal-light border border-emerald-card/25 group hover:border-gold/50 transition-all duration-500 overflow-hidden flex flex-col animate-fade-in"
              >
                {/* Image Canvas */}
                <Link href={`/gallery/${artwork.id}`} className="overflow-hidden relative block aspect-[4/5] bg-charcoal">
                  <img
                    src={artwork.image_url}
                    alt={artwork.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {artwork.status === 'auction' && (
                    <div className="absolute top-4 right-4 bg-gold text-charcoal text-[9px] tracking-widest uppercase font-bold px-3 py-1 rounded-full shadow-lg flex items-center">
                      <Icons.Hammer className="w-3 h-3 mr-1" />
                      Live Bid
                    </div>
                  )}
                </Link>
                
                {/* Details */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-gold uppercase tracking-widest font-mono">
                      By {artwork.artist_name}
                    </span>
                    <h3 className="text-lg font-serif text-platinum mt-1 group-hover:text-gold transition-colors truncate">
                      <Link href={`/gallery/${artwork.id}`}>
                        {artwork.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-silver-muted mt-2 line-clamp-2 leading-relaxed">
                      {artwork.description || 'No description provided.'}
                    </p>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-emerald-card/10 flex items-center justify-between">
                    <span className="text-sm font-semibold tracking-wider text-gold-light">
                      ${parseFloat(artwork.price).toLocaleString()}
                    </span>
                    <Link
                      href={`/gallery/${artwork.id}`}
                      className="text-xs uppercase tracking-widest text-silver-muted hover:text-gold transition-colors font-mono"
                    >
                      INSPECT ARTWORK
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </Navigation>
  );
}

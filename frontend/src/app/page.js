'use client';

import React from 'react';
import Link from 'next/link';
import Navigation from '../components/Navigation';
import { useFetch } from '../hooks/useFetch';
import { Icons } from '../components/ui/Icons';

export default function HomePage() {
  // Fetch artists for leaderboard
  const { data: artistsData, loading: artistsLoading } = useFetch('/artists');
  // Fetch artworks for featured list
  const { data: artworksData, loading: artworksLoading } = useFetch('/artworks');

  const artists = artistsData?.artists || [];
  const artworks = artworksData?.artworks || [];

  // Artworks sorted for showcase (top priced or top rated)
  const topArtworks = [...artworks].slice(0, 3);
  
  return (
    <Navigation>
      {/* 1. Hero Exhibition Welcome Banner */}
      <section className="relative min-h-[85vh] flex items-center justify-center text-center px-6 overflow-hidden border-b border-emerald-card/10">
        {/* Luxury Background Image with Dark Vignette */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 transform scale-105"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1549887534-1541e9326642?w=1600&q=80')" }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/90 to-transparent"></div>

        {/* Floating Ambient Lights */}
        <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-emerald-card/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] bg-gold/5 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="max-w-4xl relative z-10 space-y-8 animate-fade-in">
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-mono">
            A PRIVATE 1-OF-1 FINE ART CONCIERGE
          </p>
          <h1 className="text-5xl md:text-7xl font-serif font-light tracking-wide text-platinum leading-tight">
            Exclusivity in Every <br />
            <span className="gold-text-gradient font-medium font-serif italic">Brushstroke</span>
          </h1>
          <p className="text-sm md:text-base text-silver-muted max-w-2xl mx-auto leading-relaxed font-sans font-light">
            Welcome to Aura Gallery. Where world-class artists display singular physical masterpieces. 
            Once purchased, the artwork is immediately retired from the gallery and archived permanently in the collector's name.
          </p>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/gallery"
              className="px-8 py-4 bg-gold hover:bg-gold-hover text-charcoal text-xs tracking-widest font-semibold uppercase transition-all duration-300 w-full sm:w-auto shadow-lg"
            >
              BROWSE COLLECTION
            </Link>
            <Link
              href="/artists"
              className="px-8 py-4 border border-gold/50 hover:border-gold hover:bg-emerald-card/10 text-gold text-xs tracking-widest font-medium uppercase transition-all duration-300 w-full sm:w-auto"
            >
              MEET THE LEAGUE
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Featured / Top Selling This Week Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center md:text-left mb-16 flex flex-col md:flex-row items-baseline justify-between border-b border-emerald-card/20 pb-8">
          <div>
            <span className="text-xs uppercase tracking-widest text-gold font-mono">CURATED EXHIBITIONS</span>
            <h2 className="text-3xl md:text-4xl font-serif text-platinum mt-1 font-light">FEATURED MASTERPIECES</h2>
          </div>
          <Link href="/gallery" className="text-xs text-gold uppercase tracking-widest hover:underline mt-4 md:mt-0 flex items-center font-mono">
            View Full Catalog <Icons.ArrowRight className="w-3.5 h-3.5 ml-2" />
          </Link>
        </div>

        {artworksLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : topArtworks.length === 0 ? (
          <div className="text-center py-20 text-silver-muted border border-emerald-card/20">
            No artworks available in the main exhibition hall.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {topArtworks.map((artwork) => (
              <div 
                key={artwork.id} 
                className="bg-charcoal-light border border-emerald-card/25 group hover:border-gold/50 transition-all duration-500 overflow-hidden flex flex-col"
              >
                {/* Artwork Canvas */}
                <Link href={`/gallery/${artwork.id}`} className="overflow-hidden relative block aspect-square bg-charcoal">
                  <img
                    src={artwork.image_url}
                    alt={artwork.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {artwork.status === 'sold' && (
                    <div className="absolute inset-0 bg-charcoal/80 flex items-center justify-center">
                      <span className="border border-red-500 text-red-400 text-xs uppercase tracking-widest px-4 py-2 font-semibold">
                        SOLD ARCHIVE
                      </span>
                    </div>
                  )}
                  {artwork.status === 'auction' && (
                    <div className="absolute top-4 right-4 bg-gold text-charcoal text-[10px] tracking-widest uppercase font-bold px-3 py-1 rounded-full shadow-lg flex items-center">
                      <Icons.Hammer className="w-3 h-3 mr-1" />
                      Live Auction
                    </div>
                  )}
                </Link>
                
                {/* Details */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-gold uppercase tracking-widest font-mono">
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
                      Inspect Canvas
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Artist League / Leaderboard Section */}
      <section className="bg-emerald-dark/40 border-t border-b border-emerald-card/10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-widest text-gold font-mono">CREATIVE LEAGUE</span>
            <h2 className="text-3xl md:text-4xl font-serif text-platinum mt-1 font-light">ARTIST LEADERBOARD</h2>
            <p className="text-xs text-silver-muted uppercase tracking-widest mt-2">
              Ranked dynamically by customer ratings and transactional performance points
            </p>
          </div>

          {artistsLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : artists.length === 0 ? (
            <div className="text-center py-20 text-silver-muted">
              No registered artists in the database league.
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-4">
              {artists.map((artist, index) => (
                <div 
                  key={artist.id}
                  className="bg-charcoal border border-emerald-card/20 hover:border-gold/30 p-5 flex items-center justify-between transition-all duration-300"
                >
                  <div className="flex items-center space-x-6">
                    {/* Rank Badge */}
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border border-gold/30 bg-emerald-card/20 text-gold text-sm font-semibold">
                      #{index + 1}
                    </div>

                    {/* Artist Thumbnail */}
                    <img
                      src={artist.profile_image || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=100&q=80'}
                      alt={artist.name}
                      className="w-12 h-12 object-cover rounded-full border border-emerald-card/40"
                    />

                    {/* Text Profile */}
                    <div>
                      <h3 className="text-base font-serif text-platinum">
                        <Link href={`/artists/${artist.id}`} className="hover:text-gold transition-colors">
                          {artist.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-silver-muted truncate max-w-xs md:max-w-md mt-0.5">
                        {artist.bio || 'Fine art creator.'}
                      </p>
                    </div>
                  </div>

                  {/* Rating / Score stats */}
                  <div className="flex items-center space-x-8 text-right">
                    <div className="hidden sm:flex flex-col">
                      <span className="text-[10px] text-silver-muted uppercase tracking-widest">Average Rating</span>
                      <span className="text-sm font-semibold text-gold flex items-center justify-end mt-0.5">
                        <Icons.Star className="w-3.5 h-3.5 fill-gold stroke-gold mr-1" />
                        {artist.average_rating || '5.0'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-silver-muted uppercase tracking-widest">League Score</span>
                      <span className="text-sm font-bold text-gold-light mt-0.5 font-mono">
                        {artist.ranking_points} pts
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Luxury Aesthetic Middle Quote Banner */}
      <section className="py-28 px-6 text-center max-w-4xl mx-auto space-y-6">
        <Icons.Award className="w-8 h-8 text-gold mx-auto opacity-80" />
        <blockquote className="text-2xl md:text-3xl font-serif italic text-platinum font-light leading-relaxed">
          "Art is not what you see, but what you make others see. Aura Gallery captures that singular experience, reserving unique canvases for true visionaries."
        </blockquote>
        <cite className="block text-xs uppercase tracking-widest text-silver-muted mt-4 font-mono">
          — EDGAR DEGAS
        </cite>
      </section>
    </Navigation>
  );
}

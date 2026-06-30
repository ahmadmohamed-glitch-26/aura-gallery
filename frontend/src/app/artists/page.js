'use client';

import React from 'react';
import Link from 'next/link';
import Navigation from '../../components/Navigation';
import { useFetch } from '../../hooks/useFetch';
import { Icons } from '../../components/ui/Icons';

export default function ArtistsPage() {
  const { data, loading, error } = useFetch('/artists');

  const artists = data?.artists || [];

  return (
    <Navigation>
      <div className="max-w-7xl mx-auto px-6 py-16 flex-grow">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-gold font-mono">ART EXHIBITORS</span>
          <h1 className="text-4xl md:text-5xl font-serif text-platinum mt-1 font-light">THE ARTIST LEAGUE</h1>
          <p className="text-xs text-silver-muted uppercase tracking-widest mt-2 max-w-md mx-auto leading-relaxed">
            Discover world-class creators ranked dynamically by sales metrics and collector ratings.
          </p>
        </div>

        {/* Directory Listings */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-300 font-mono text-sm border border-red-500/20 bg-red-950/20">
            {error}
          </div>
        ) : artists.length === 0 ? (
          <div className="text-center py-20 text-silver-muted border border-emerald-card/20">
            No registered artists found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {artists.map((artist, index) => (
              <div 
                key={artist.id}
                className="bg-charcoal-light border border-emerald-card/20 hover:border-gold/40 p-8 flex flex-col md:flex-row items-center md:items-start gap-8 transition-all duration-300 animate-fade-in"
              >
                
                {/* Profile Cover/Avatar */}
                <div className="relative">
                  <img
                    src={artist.profile_image || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80'}
                    alt={artist.name}
                    className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-full border-2 border-gold/20"
                  />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gold text-charcoal text-xs font-bold font-mono px-3 py-0.5 rounded-full shadow-lg">
                    RANK #{index + 1}
                  </div>
                </div>

                {/* Info details */}
                <div className="flex-grow space-y-4 text-center md:text-left">
                  <div>
                    <h2 className="text-2xl font-serif text-platinum hover:text-gold transition-colors">
                      <Link href={`/artists/${artist.id}`}>
                        {artist.name}
                      </Link>
                    </h2>
                    <p className="text-[10px] text-silver-muted font-mono uppercase tracking-widest mt-1">
                      Leaderboard Score: {artist.ranking_points} Points
                    </p>
                  </div>

                  <p className="text-xs text-silver-muted line-clamp-3 leading-relaxed font-light font-sans">
                    {artist.bio || 'This creator is exhibiting fine physical art on the Aura Gallery platform.'}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-6 text-xs font-mono uppercase tracking-wider">
                    <span className="text-gold flex items-center">
                      <Icons.Star className="w-3.5 h-3.5 fill-gold stroke-gold mr-1" />
                      {artist.average_rating || '5.0'} / 5.0 Rating
                    </span>
                    <span className="text-silver-muted">
                      Custom order: <span className="text-gold-light">${parseFloat(artist.custom_order_price).toLocaleString()}</span>
                    </span>
                  </div>

                  <div className="pt-4 border-t border-emerald-card/10">
                    <Link
                      href={`/artists/${artist.id}`}
                      className="inline-flex items-center text-xs text-gold uppercase tracking-widest hover:underline font-mono"
                    >
                      ENTER PORTFOLIO <Icons.ArrowRight className="w-3.5 h-3.5 ml-2" />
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

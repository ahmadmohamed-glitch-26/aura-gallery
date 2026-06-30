'use client';

import React from 'react';
import Link from 'next/link';
import Navigation from '../../components/Navigation';
import { useFetch } from '../../hooks/useFetch';
import { Icons } from '../../components/ui/Icons';

export default function AuctionsPage() {
  const { data, loading, error } = useFetch('/auctions');

  const auctions = data?.auctions || [];

  return (
    <Navigation>
      <div className="max-w-7xl mx-auto px-6 py-16 flex-grow">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-gold font-mono">HIGH-DEMAND MASTERPIECES</span>
          <h1 className="text-4xl md:text-5xl font-serif text-platinum mt-1 font-light">LIVE EXCLUSIVES AUCTION</h1>
          <p className="text-xs text-silver-muted uppercase tracking-widest mt-2 max-w-md mx-auto leading-relaxed">
            Highly-coveted canvases placed in the virtual auction space by administrators.
          </p>
        </div>

        {/* Listings */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-300 font-mono text-sm border border-red-500/20 bg-red-950/20">
            {error}
          </div>
        ) : auctions.length === 0 ? (
          <div className="text-center py-20 text-silver-muted border border-emerald-card/20">
            No active auctions in this exhibition hall.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {auctions.map((auction) => (
              <div 
                key={auction.id}
                className="bg-charcoal-light border border-emerald-card/20 hover:border-gold/45 transition-all duration-300 overflow-hidden flex flex-col justify-between animate-fade-in"
              >
                {/* Artwork image */}
                <Link href={`/gallery/${auction.artwork_id}`} className="block aspect-[4/5] overflow-hidden relative bg-charcoal">
                  <img
                    src={auction.image_url}
                    alt={auction.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-103"
                  />
                  <div className="absolute top-4 right-4 bg-gold text-charcoal text-[9px] tracking-widest uppercase font-bold px-3 py-1 rounded-full shadow-lg">
                    ACTIVE BIDDING
                  </div>
                </Link>

                {/* Details */}
                <div className="p-6 space-y-6 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-gold uppercase tracking-widest font-mono">
                      By {auction.artist_name}
                    </span>
                    <h3 className="text-xl font-serif text-platinum mt-1 truncate">
                      <Link href={`/gallery/${auction.artwork_id}`} className="hover:text-gold transition-colors">
                        {auction.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-silver-muted mt-2 line-clamp-2 leading-relaxed">
                      {auction.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="border-t border-emerald-card/15 pt-4 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-silver-muted uppercase tracking-widest font-mono">Current Bid</span>
                      <p className="text-lg font-bold text-gold-light mt-0.5">${parseFloat(auction.current_bid).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-silver-muted uppercase tracking-widest font-mono">Ends Soon</span>
                      <p className="text-xs font-mono font-semibold text-platinum mt-1">
                        {new Date(auction.end_time).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      href={`/gallery/${auction.artwork_id}`}
                      className="block text-center py-3 bg-gold hover:bg-gold-hover text-charcoal text-xs font-semibold tracking-widest uppercase transition-all"
                    >
                      INSPECT & PLACE BID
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

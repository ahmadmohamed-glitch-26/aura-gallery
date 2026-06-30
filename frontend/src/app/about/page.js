'use client';

import React from 'react';
import Navigation from '../../components/Navigation';

export default function AboutPage() {
  return (
    <Navigation>
      <div className="max-w-4xl mx-auto px-6 py-20 flex-grow space-y-16 animate-fade-in">
        
        {/* Title Banner */}
        <div className="text-center">
          <span className="text-xs uppercase tracking-widest text-gold font-mono">OUR PHILOSOPHY</span>
          <h1 className="text-4xl md:text-6xl font-serif text-platinum mt-2 font-light">AURA GALLERY</h1>
          <p className="text-xs text-silver-muted uppercase tracking-widest mt-2">
            The Digital Sanctuary of One-of-One Masterpieces
          </p>
        </div>

        {/* Narrative columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-sm leading-relaxed text-silver-muted font-sans font-light">
          <div className="space-y-6">
            <h2 className="text-xl font-serif text-platinum font-light">The Concept of Singular Canvas</h2>
            <p>
              In a world flooded by infinite digital duplication, Aura Gallery acts as a digital sanctuary that honors physical exclusivity. 
              We believe that fine art is a conversation between the canvas and the collector — a conversation that should remain personal and unduplicated.
            </p>
            <p>
              By restricting our catalog strictly to 1-of-1 transactions, we guarantee that once a masterpiece is acquired, it belongs solely to its new custodian. 
              The catalog item is immediately retired to the artist's sold archives, securing its historical record and provenance forever.
            </p>
          </div>
          <div className="space-y-6">
            <h2 className="text-xl font-serif text-platinum font-light">Empowering the Artist League</h2>
            <p>
              Traditional exhibition spaces place high gatekeeper barriers. Aura Gallery establishes a direct link between discerning collectors and world-class creators. 
              Our ranking system (The Artist League) values creators dynamically based on the quality of their work and their transaction logs.
            </p>
            <p>
              In addition, our custom orders system enables collectors to request custom commissions directly from their favorite artists at fixed, transparent prices, 
              bringing the premium physical gallery commission experience to the digital space.
            </p>
          </div>
        </div>

        {/* Aesthetic image showcase */}
        <div className="border border-emerald-card/25 p-4 bg-charcoal-light flex items-center justify-center">
          <div className="relative w-full h-80 bg-charcoal overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&q=80"
              alt="Art exhibition hall view"
              className="w-full h-full object-cover opacity-45"
            />
            <div className="absolute inset-0 flex items-center justify-center text-center p-6">
              <span className="text-lg md:text-2xl font-serif italic text-gold-light max-w-lg">
                "We provide a virtual exhibition environment that mimics the prestigious halls of historic museums."
              </span>
            </div>
          </div>
        </div>

      </div>
    </Navigation>
  );
}

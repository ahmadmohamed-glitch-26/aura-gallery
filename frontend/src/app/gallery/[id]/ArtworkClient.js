'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { apiRequest } from '../../../utils/api';
import Navigation from '../../../components/Navigation';
import { Icons } from '../../../components/ui/Icons';

export default function ArtworkClient({ artworkId, initialArtwork, initialRatings, errorMsg }) {
  const { user } = useAuth();
  const router = useRouter();

  const [artwork, setArtwork] = useState(initialArtwork);
  const [ratings, setRatings] = useState(initialRatings);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState(errorMsg);
  const [actionSuccess, setActionSuccess] = useState('');

  // Rating state
  const [ratingVal, setRatingVal] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  // Bid state (for auction)
  const [bidAmount, setBidAmount] = useState('');
  const [auctionInfo, setAuctionInfo] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');

  // Re-fetch details
  const refreshArtwork = async () => {
    try {
      const data = await apiRequest(`/artworks/${artworkId}`);
      if (data.success) {
        setArtwork(data.artwork);
        setRatings(data.ratings);
      }
    } catch (err) {
      console.error('Error refreshing artwork details:', err);
    }
  };

  // Fetch auction details if status is 'auction'
  const fetchAuctionDetails = async () => {
    if (artwork?.status !== 'auction') return;
    try {
      const data = await apiRequest('/auctions');
      if (data.success) {
        const found = data.auctions.find(auc => auc.artwork_id === artworkId);
        if (found) {
          setAuctionInfo(found);
          setBidAmount(parseFloat(found.current_bid) + 100);
        }
      }
    } catch (err) {
      console.error('Error fetching auction status:', err);
    }
  };

  useEffect(() => {
    if (artwork?.status === 'auction') {
      fetchAuctionDetails();
    }
  }, [artwork?.status]);

  // Bidding Timer Countdown
  useEffect(() => {
    if (!auctionInfo) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(auctionInfo.end_time).getTime();
      const distance = end - now;

      if (distance < 0) {
        setTimeLeft('AUCTION CLOSED');
        clearInterval(timer);
        refreshArtwork();
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [auctionInfo]);

  // Handle immediate purchase
  const handleBuy = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    if (user.role !== 'customer') {
      setActionError('Only verified Customer accounts can purchase artworks.');
      return;
    }

    setLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const data = await apiRequest(`/artworks/${artworkId}/buy`, {
        method: 'POST',
      });

      if (data.success) {
        setActionSuccess(data.message);
        await refreshArtwork();
      }
    } catch (err) {
      setActionError(err.message || 'Purchase processing failed.');
    } finally {
      setLoading(false);
    }
  };

  // Handle placing bid
  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!user) {
      router.push('/auth');
      return;
    }

    if (user.role !== 'customer') {
      setActionError('Only customer profiles can place auction bids.');
      return;
    }

    setLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const data = await apiRequest(`/auctions/${auctionInfo.id}/bid`, {
        method: 'POST',
        body: JSON.stringify({ bidAmount }),
      });

      if (data.success) {
        setActionSuccess(data.message);
        await fetchAuctionDetails();
      }
    } catch (err) {
      setActionError(err.message || 'Bidding transaction aborted.');
    } finally {
      setLoading(false);
    }
  };

  // Handle rating submission
  const handleRate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const data = await apiRequest(`/artworks/${artworkId}/rate`, {
        method: 'POST',
        body: JSON.stringify({ rating_value: ratingVal, comment: ratingComment }),
      });

      if (data.success) {
        setActionSuccess('Thank you! Your rating has been recorded.');
        setRatingComment('');
        await refreshArtwork();
      }
    } catch (err) {
      setActionError(err.message || 'Failed to submit rating. Make sure you are the buyer.');
    } finally {
      setLoading(false);
    }
  };

  if (actionError && !artwork) {
    return (
      <Navigation>
        <div className="max-w-xl mx-auto py-20 px-6 text-center">
          <div className="p-6 bg-red-950/20 border border-red-500/20 text-red-300 rounded mb-6 font-mono text-sm">
            {actionError}
          </div>
          <Link href="/gallery" className="text-gold hover:underline tracking-widest uppercase text-xs">
            Return to exhibition catalog
          </Link>
        </div>
      </Navigation>
    );
  }

  return (
    <Navigation>
      <div className="max-w-7xl mx-auto px-6 py-16 flex-grow">
        
        {/* Breadcrumbs */}
        <div className="mb-8">
          <Link href="/gallery" className="text-xs text-silver-muted uppercase tracking-widest hover:text-gold transition-colors font-mono">
            ← EXHIBITION CATALOG
          </Link>
        </div>

        {/* Action Banners */}
        {actionError && (
          <div className="mb-8 p-4 bg-red-950/30 border border-red-500/30 text-red-300 text-xs tracking-wider font-mono rounded">
            {actionError}
          </div>
        )}
        {actionSuccess && (
          <div className="mb-8 p-4 bg-emerald-950/30 border border-gold/30 text-gold-light text-xs tracking-wider rounded">
            {actionSuccess}
          </div>
        )}

        {/* Master Showcase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Canvas column (12 col grid split 7 / 5) */}
          <div className="lg:col-span-7 bg-charcoal-light border border-emerald-card/20 p-4 md:p-8 flex items-center justify-center">
            <div className="relative w-full aspect-[4/5] bg-charcoal">
              <img
                src={artwork.image_url}
                alt={artwork.title}
                className="w-full h-full object-cover shadow-2xl border border-emerald-card/15"
              />
              
              {/* Overlays */}
              {artwork.status === 'sold' && (
                <div className="absolute top-4 left-4 bg-red-600 text-white text-xs uppercase tracking-widest px-4 py-1.5 font-bold shadow-lg">
                  SOLD ARCHIVE
                </div>
              )}
              {artwork.status === 'auction' && (
                <div className="absolute top-4 left-4 bg-gold text-charcoal text-xs uppercase tracking-widest px-4 py-1.5 font-bold shadow-lg">
                  LIVE AUCTION
                </div>
              )}
            </div>
          </div>

          {/* Details column */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Title / Artist info */}
            <div>
              <span className="text-xs text-gold uppercase tracking-[0.3em] font-mono">
                Physical Canvas 1-of-1
              </span>
              <h1 className="text-4xl md:text-5xl font-serif text-platinum mt-2 font-light">
                {artwork.title}
              </h1>
              <p className="text-sm text-silver-muted mt-2">
                Created by{' '}
                <Link href={`/artists/${artwork.artist_id}`} className="text-gold hover:underline font-serif text-base ml-1">
                  {artwork.artist_name}
                </Link>
              </p>
            </div>

            {/* Price section */}
            <div className="bg-charcoal-light border border-emerald-card/15 p-6 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Exhibition price</p>
                <p className="text-2xl font-bold text-gold-light mt-1 font-sans">
                  ${parseFloat(artwork.price).toLocaleString()}
                </p>
              </div>

              {artwork.status === 'available' && (
                <button
                  onClick={handleBuy}
                  disabled={loading}
                  className="px-6 py-3.5 gold-gradient text-charcoal text-xs tracking-widest font-semibold uppercase hover:bg-gold-hover transition-all"
                >
                  {loading ? 'CHECKING OUT...' : 'BUY MASTERPIECE'}
                </button>
              )}

              {artwork.status === 'sold' && (
                <span className="text-xs uppercase tracking-widest border border-red-500/40 text-red-400 px-4 py-2 font-semibold font-mono">
                  SOLD SECURED
                </span>
              )}
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-widest text-platinum font-semibold font-mono">CANVAS METRICS & BIO</h3>
              <p className="text-sm text-silver-muted leading-relaxed font-light font-sans">
                {artwork.description || 'This is a singular masterpiece available in our digital catalogs.'}
              </p>
            </div>

            {/* Auction Bidding Block */}
            {artwork.status === 'auction' && auctionInfo && (
              <div className="bg-emerald-dark/20 border border-gold/25 p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-emerald-card/10 pb-4">
                  <div>
                    <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Current Bid</span>
                    <p className="text-2xl font-bold text-gold font-mono mt-1">${parseFloat(auctionInfo.current_bid).toLocaleString()}</p>
                    <p className="text-[9px] text-silver-muted font-sans mt-0.5">
                      Bidder: {auctionInfo.highest_bidder_name || 'Starting Price'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Time Remaining</span>
                    <p className="text-sm font-semibold text-gold-light mt-1 font-mono">{timeLeft}</p>
                  </div>
                </div>

                <form onSubmit={handlePlaceBid} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                      Your Bid Amount ($)
                    </label>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={`Min bid $${parseFloat(auctionInfo.current_bid) + 100}`}
                      className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-4 py-3 text-sm text-platinum outline-none rounded-none font-mono"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-gold hover:bg-gold-hover text-charcoal text-xs tracking-widest font-semibold uppercase transition-all"
                  >
                    PLACE LIVE BID
                  </button>
                </form>
              </div>
            )}

            {/* Artist mini profile info */}
            <div className="border-t border-emerald-card/15 pt-6 space-y-4">
              <h4 className="text-xs uppercase tracking-widest text-platinum font-semibold font-mono">EXHIBITING CREATOR</h4>
              <div className="flex items-start space-x-4 bg-charcoal-light p-4 border border-emerald-card/10">
                <img
                  src={artwork.artist_profile_image || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=100&q=80'}
                  alt={artwork.artist_name}
                  className="w-12 h-12 object-cover rounded-full border border-emerald-card/30"
                />
                <div>
                  <h5 className="font-serif text-platinum text-base">{artwork.artist_name}</h5>
                  <p className="text-xs text-silver-muted mt-1 line-clamp-2 leading-relaxed">
                    {artwork.artist_bio || 'A master-class creator exhibiting fine artwork.'}
                  </p>
                  <Link
                    href={`/artists/${artwork.artist_id}`}
                    className="text-[10px] text-gold uppercase tracking-widest hover:underline mt-2 inline-block font-mono"
                  >
                    View Artist Hall →
                  </Link>
                </div>
              </div>
            </div>

            {/* Ratings & Reviews */}
            <div className="border-t border-emerald-card/15 pt-6 space-y-6">
              <h4 className="text-xs uppercase tracking-widest text-platinum font-semibold font-mono">COLLECTOR REVIEWS</h4>

              {/* Submit rating panel (Only for Customer role if the artwork is sold) */}
              {artwork.status === 'sold' && user && user.role === 'customer' && (
                <form onSubmit={handleRate} className="bg-charcoal-light border border-emerald-card/15 p-4 space-y-4">
                  <span className="text-[10px] text-gold uppercase tracking-widest font-mono">Rate this purchase</span>
                  <div className="flex items-center space-x-4">
                    <span className="text-xs text-silver-muted uppercase tracking-widest font-mono">Score:</span>
                    <select
                      value={ratingVal}
                      onChange={(e) => setRatingVal(parseInt(e.target.value))}
                      className="bg-charcoal border border-emerald-card/45 focus:border-gold px-2 py-1 text-sm text-platinum outline-none"
                    >
                      <option value="5">5 Stars (Excellent)</option>
                      <option value="4">4 Stars (Good)</option>
                      <option value="3">3 Stars (Average)</option>
                      <option value="2">2 Stars (Poor)</option>
                      <option value="1">1 Star (Terrible)</option>
                    </select>
                  </div>
                  <div>
                    <textarea
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                      placeholder="Share your thoughts about this masterpiece..."
                      className="w-full h-20 bg-charcoal border border-emerald-card/45 focus:border-gold p-3 text-sm text-platinum outline-none rounded-none"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-gold hover:bg-gold hover:text-charcoal text-gold text-xs tracking-widest uppercase transition-all"
                  >
                    SUBMIT RATING
                  </button>
                </form>
              )}

              {/* Reviews listing */}
              {ratings.length === 0 ? (
                <p className="text-xs text-silver-muted italic">This artwork has not been reviewed by its collector yet.</p>
              ) : (
                <div className="space-y-4">
                  {ratings.map((rate) => (
                    <div key={rate.id} className="bg-charcoal-light p-4 border border-emerald-card/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-platinum font-semibold">{rate.customer_name}</span>
                        <span className="text-xs text-gold flex items-center">
                          <Icons.Star className="w-3.5 h-3.5 fill-gold stroke-gold mr-1" />
                          {rate.rating_value}.0
                        </span>
                      </div>
                      <p className="text-xs text-silver-muted leading-relaxed italic">
                        "{rate.comment || 'Masterpiece purchase successfully confirmed.'}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </Navigation>
  );
}

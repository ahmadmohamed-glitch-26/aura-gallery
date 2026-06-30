'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';
import Navigation from '../../components/Navigation';
import { Icons } from '../../components/ui/Icons';

export default function CustomOrdersPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch artist listings (exhibiting artists for quick request redirection)
  const fetchArtistsList = async () => {
    try {
      const data = await apiRequest('/artists');
      if (data.success) {
        setArtists(data.artists);
      }
    } catch (err) {
      console.error('Error fetching artists list:', err);
    }
  };

  // Fetch custom orders list if logged in
  const fetchMyOrders = async () => {
    if (!user) return;
    try {
      const data = await apiRequest('/artists/dashboard/custom-orders');
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error('Error fetching custom orders:', err);
      setError(err.message || 'Failed to load custom orders.');
    }
  };

  const loadData = async () => {
    setLoading(true);
    await fetchArtistsList();
    if (user) {
      await fetchMyOrders();
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handle artist dashboard action
  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/artists/dashboard/custom-orders/${orderId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      if (data.success) {
        setSuccess(`Order successfully marked as ${newStatus}.`);
        await fetchMyOrders();
      }
    } catch (err) {
      setError(err.message || 'Failed to update order status.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'requested':
        return 'text-yellow-400 border-yellow-400/40 bg-yellow-400/5';
      case 'accepted':
        return 'text-blue-400 border-blue-400/40 bg-blue-400/5';
      case 'completed':
        return 'text-gold border-gold/40 bg-gold/5';
      case 'declined':
        return 'text-red-400 border-red-400/40 bg-red-400/5';
      default:
        return 'text-silver-muted border-emerald-card/20';
    }
  };

  return (
    <Navigation>
      <div className="max-w-7xl mx-auto px-6 py-16 flex-grow">
        
        {/* Header Title */}
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-gold font-mono">TAILORED CREATIONS</span>
          <h1 className="text-4xl md:text-5xl font-serif text-platinum mt-1 font-light">CUSTOM COMMISSIONS</h1>
          <p className="text-xs text-silver-muted uppercase tracking-widest mt-2 max-w-md mx-auto leading-relaxed">
            Request an artist to produce a custom canvas matching your parameters, or manage incoming orders.
          </p>
        </div>

        {/* Global actions result */}
        {error && (
          <div className="mb-8 p-4 bg-red-950/30 border border-red-500/30 text-red-300 text-xs font-mono rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-8 p-4 bg-emerald-950/30 border border-gold/30 text-gold-light text-xs rounded">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Dashboard Area (Col span 7) */}
          <div className="lg:col-span-7 space-y-8">
            <h2 className="text-xl font-serif text-platinum border-b border-emerald-card/25 pb-4">
              {user ? `${user.role.toUpperCase()} COMMISSION DASHBOARD` : 'YOUR COMMISSIONS'}
            </h2>

            {loading ? (
              <div className="flex justify-center items-center h-48">
                <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : !user ? (
              <div className="bg-charcoal-light border border-emerald-card/20 p-8 text-center space-y-4">
                <p className="text-sm text-silver-muted">
                  Log in to track your commission requests or manage artist requests.
                </p>
                <Link
                  href="/auth"
                  className="inline-block border border-gold text-gold hover:bg-gold hover:text-charcoal px-6 py-3 text-xs tracking-widest uppercase font-semibold"
                >
                  LOG IN TO DASHBOARD
                </Link>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-16 text-center text-silver-muted border border-emerald-card/15 italic">
                You have no active or historical commission records.
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div 
                    key={order.id}
                    className="bg-charcoal-light border border-emerald-card/20 p-6 space-y-4"
                  >
                    {/* Header line */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Commission ID</span>
                        <p className="text-xs font-mono text-platinum truncate max-w-xs">{order.id}</p>
                      </div>
                      <span className={`text-[10px] uppercase font-mono tracking-widest px-3 py-1 border rounded-full ${getStatusStyle(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Content Details */}
                    <div className="border-t border-b border-emerald-card/10 py-4 space-y-2">
                      <p className="text-xs text-silver-muted font-mono uppercase tracking-wider">
                        {user.role === 'artist' ? 'Request From' : 'Target Artist'}:{' '}
                        <span className="text-platinum font-sans font-medium">
                          {user.role === 'artist' ? order.customer_name : order.artist_name}
                        </span>{' '}
                        ({user.role === 'artist' ? order.customer_email : order.artist_email})
                      </p>
                      <p className="text-sm text-platinum font-light leading-relaxed italic">
                        "{order.description}"
                      </p>
                    </div>

                    {/* Price & Action Triggers */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[9px] text-silver-muted uppercase tracking-widest font-mono">Agreed price</span>
                        <p className="text-base font-bold text-gold font-sans">${parseFloat(order.price).toLocaleString()}</p>
                      </div>

                      {/* Artist specific responses */}
                      {user.role === 'artist' && order.status === 'requested' && (
                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleOrderStatusUpdate(order.id, 'declined')}
                            className="px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-500 hover:text-white text-[10px] uppercase font-semibold font-sans tracking-wider"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => handleOrderStatusUpdate(order.id, 'accepted')}
                            className="px-4 py-2 bg-emerald-card text-gold hover:text-gold-light border border-gold/40 text-[10px] uppercase font-semibold font-sans tracking-wider"
                          >
                            Accept Order
                          </button>
                        </div>
                      )}

                      {user.role === 'artist' && order.status === 'accepted' && (
                        <button
                          onClick={() => handleOrderStatusUpdate(order.id, 'completed')}
                          className="px-4 py-2 gold-gradient text-charcoal text-[10px] uppercase font-semibold font-sans tracking-widest"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Commissions Board directory (Col span 5) */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-xl font-serif text-platinum border-b border-emerald-card/25 pb-4">
              CREATORS DIRECTORY
            </h2>
            
            <p className="text-xs text-silver-muted leading-relaxed">
              Below are artists accepting custom physical orders. Click on their name to submit a customized order request.
            </p>

            <div className="space-y-4">
              {artists.map((artist) => (
                <div 
                  key={artist.id}
                  className="bg-charcoal-light border border-emerald-card/20 p-5 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-4">
                    <img
                      src={artist.profile_image || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=100&q=80'}
                      alt={artist.name}
                      className="w-10 h-10 object-cover rounded-full border border-emerald-card/45"
                    />
                    <div>
                      <h4 className="font-serif text-platinum text-base">
                        <Link href={`/artists/${artist.id}`} className="hover:text-gold transition-colors">
                          {artist.name}
                        </Link>
                      </h4>
                      <p className="text-[10px] text-gold font-mono uppercase">Rating: {artist.average_rating || '5.0'} ★</p>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <span className="text-[9px] text-silver-muted uppercase tracking-widest font-mono">Commission Price</span>
                    <span className="text-sm font-semibold text-gold-light mt-0.5">${parseFloat(artist.custom_order_price).toLocaleString()}</span>
                    <Link
                      href={`/artists/${artist.id}`}
                      className="text-[9px] text-gold uppercase tracking-widest hover:underline mt-1 font-mono"
                    >
                      REQUEST →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </Navigation>
  );
}

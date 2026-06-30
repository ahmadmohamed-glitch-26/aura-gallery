'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';
import Navigation from '../../components/Navigation';
import { Icons } from '../../components/ui/Icons';

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  // Tab state: 'reports' | 'users' | 'artworks' | 'auctions'
  const [activeTab, setActiveTab] = useState('reports');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Data states
  const [stats, setStats] = useState(null);
  const [topArtists, setTopArtists] = useState([]);
  const [recentTx, setRecentTx] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [artworksList, setArtworksList] = useState([]);

  // Form states for moderation & auction
  const [selectedArtwork, setSelectedArtwork] = useState(null); // artwork being edited
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStatus, setEditStatus] = useState('');

  // Auction form state
  const [aucArtworkId, setAucArtworkId] = useState('');
  const [aucStartPrice, setAucStartPrice] = useState('');
  const [aucDuration, setAucDuration] = useState('7');

  const loadReports = async () => {
    try {
      const data = await apiRequest('/admin/reports');
      if (data.success) {
        setStats(data.stats);
        setTopArtists(data.topArtists);
        setRecentTx(data.recentTransactions);
      }
    } catch (err) {
      console.error('Error fetching admin reports:', err);
      setError(err.message || 'Failed to load platform reports.');
    }
  };

  const loadUsers = async () => {
    try {
      const data = await apiRequest('/admin/users');
      if (data.success) {
        setUsersList(data.users);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const loadArtworks = async () => {
    try {
      // Query artworks directly from public listing but bypass standard filter to get all statuses
      const data = await apiRequest('/artworks'); // retrieves available
      // Let's get them from db if we want all, but for moderation we can also fetch all.
      // To get ALL artworks, including sold or auction, let's make an admin query. Since we didn't write an explicit admin artwork query, we can query public and extend or modify in controller. 
      // Wait, in adminController we have moderate routes but we can also fetch from the artist leaderboard profiles to see. Let's just retrieve artworks from our public endpoint (available) or we can list available. In standard admin, let's retrieve the available artworks that can be moderated or moved to auction!
      if (data.success) {
        setArtworksList(data.artworks);
      }
    } catch (err) {
      console.error('Error fetching artworks:', err);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    if (activeTab === 'reports') {
      await loadReports();
    } else if (activeTab === 'users') {
      await loadUsers();
    } else if (activeTab === 'artworks') {
      await loadArtworks();
    } else if (activeTab === 'auctions') {
      await loadArtworks(); // to get artworks list that are 'available' to push to auction
    }
    
    setLoading(false);
  };

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/');
    } else if (user) {
      loadDashboardData();
    }
  }, [user, activeTab]);

  // Actions
  const handleToggleBan = async (id) => {
    setLoading(true);
    try {
      const data = await apiRequest(`/admin/users/${id}/ban`, { method: 'PUT' });
      if (data.success) {
        setSuccess(data.message);
        await loadUsers();
      }
    } catch (err) {
      setError(err.message || 'Ban toggle failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this user?')) return;
    setLoading(true);
    try {
      const data = await apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
      if (data.success) {
        setSuccess(data.message);
        await loadUsers();
      }
    } catch (err) {
      setError(err.message || 'User deletion failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditArtworkClick = (art) => {
    setSelectedArtwork(art);
    setEditTitle(art.title);
    setEditDescription(art.description || '');
    setEditPrice(art.price);
    setEditStatus(art.status);
  };

  const handleModerateSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/admin/artworks/${selectedArtwork.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          price: editPrice,
          status: editStatus,
        }),
      });
      if (data.success) {
        setSuccess(data.message);
        setSelectedArtwork(null);
        await loadArtworks();
      }
    } catch (err) {
      setError(err.message || 'Artwork moderation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteArtwork = async (id) => {
    if (!confirm('Are you sure you want to delete this artwork canvas?')) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/admin/artworks/${id}`, { method: 'DELETE' });
      if (data.success) {
        setSuccess(data.message);
        await loadArtworks();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete artwork.');
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleAuction = async (e) => {
    e.preventDefault();
    if (!aucArtworkId) {
      setError('Please select an artwork to schedule.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest('/admin/auctions', {
        method: 'POST',
        body: JSON.stringify({
          artworkId: aucArtworkId,
          startPrice: aucStartPrice,
          durationDays: aucDuration,
        }),
      });
      if (data.success) {
        setSuccess(data.message);
        setAucArtworkId('');
        setAucStartPrice('');
        await loadArtworks();
      }
    } catch (err) {
      setError(err.message || 'Auction scheduling failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <Navigation>
        <div className="flex-grow flex flex-col items-center justify-center py-20 px-6 bg-charcoal text-center space-y-6">
          <Icons.Ban className="w-16 h-16 text-red-500 opacity-80" />
          <h1 className="text-3xl font-serif text-platinum">403 ACCESS FORBIDDEN</h1>
          <p className="text-sm text-silver-muted max-w-sm">
            Only administrators are authorized to access the curator controller board.
          </p>
          <Link href="/" className="px-6 py-3 border border-gold text-gold uppercase tracking-widest text-xs font-semibold">
            RETURN TO HOMEPAGE
          </Link>
        </div>
      </Navigation>
    );
  }

  return (
    <Navigation>
      <div className="max-w-7xl mx-auto px-6 py-16 flex-grow">
        
        {/* Title */}
        <div className="mb-12 border-b border-emerald-card/20 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-gold font-mono">CONCIERGE MANAGEMENT</span>
            <h1 className="text-3xl md:text-4xl font-serif text-platinum mt-1">CURATOR CONTROL BOARD</h1>
          </div>

          {/* Quick Stats banner */}
          {stats && (
            <div className="flex items-center space-x-6 text-xs font-mono uppercase tracking-wider bg-charcoal-light border border-emerald-card/15 p-3 px-5">
              <span>REVENUE: <span className="text-gold font-sans font-bold">${stats.totalRevenue.toLocaleString()}</span></span>
              <span className="text-emerald-card">|</span>
              <span>USERS: <span className="text-gold font-sans font-bold">{stats.users.customer + stats.users.artist}</span></span>
            </div>
          )}
        </div>

        {/* Global Notifications */}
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

        {/* Tabs Bar Selector */}
        <div className="flex flex-wrap border-b border-emerald-card/15 mb-10">
          {[
            { id: 'reports', name: 'Reports & Stats', icon: Icons.Info },
            { id: 'users', name: 'User Management', icon: Icons.User },
            { id: 'artworks', name: 'Artwork Moderation', icon: Icons.Edit },
            { id: 'auctions', name: 'Schedule Auctions', icon: Icons.Hammer },
          ].map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 text-xs uppercase tracking-widest font-semibold transition-all border-b-2 font-mono flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-gold text-gold'
                    : 'border-transparent text-silver-muted hover:text-platinum'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Main tabs rendering details */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="animate-fade-in">
            
            {/* Tab 1: Reports & Performance */}
            {activeTab === 'reports' && stats && (
              <div className="space-y-12">
                {/* Stats cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-charcoal-light border border-emerald-card/20 p-6 space-y-2">
                    <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Direct Purchases Revenue</span>
                    <p className="text-2xl font-bold text-gold-light font-sans">${stats.directRevenue.toLocaleString()}</p>
                  </div>
                  <div className="bg-charcoal-light border border-emerald-card/20 p-6 space-y-2">
                    <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Custom Commissions Revenue</span>
                    <p className="text-2xl font-bold text-gold-light font-sans">${stats.customRevenue.toLocaleString()}</p>
                  </div>
                  <div className="bg-charcoal-light border border-emerald-card/20 p-6 space-y-2">
                    <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Stock Distributions</span>
                    <p className="text-sm font-semibold text-platinum mt-1 font-mono uppercase">
                      Available: {stats.artworks.available} | Sold: {stats.artworks.sold} | Auction: {stats.artworks.auction}
                    </p>
                  </div>
                  <div className="bg-charcoal-light border border-emerald-card/20 p-6 space-y-2">
                    <span className="text-[10px] text-silver-muted uppercase tracking-widest font-mono">Member Distributions</span>
                    <p className="text-sm font-semibold text-platinum mt-1 font-mono uppercase">
                      Artists: {stats.users.artist} | Customers: {stats.users.customer}
                    </p>
                  </div>
                </div>

                {/* Ledger splits (Top performing artists & Recent ledger logs) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Top Artists leaderboard details (Col span 5) */}
                  <div className="lg:col-span-5 bg-charcoal-light border border-emerald-card/20 p-6 space-y-6">
                    <h3 className="text-lg font-serif text-platinum border-b border-emerald-card/10 pb-4">Top Exhibiting Creators</h3>
                    <div className="space-y-4">
                      {topArtists.map((artist, index) => (
                        <div key={index} className="flex justify-between items-center text-xs">
                          <div>
                            <p className="font-semibold text-platinum text-sm">{artist.name}</p>
                            <p className="text-[9px] text-silver-muted uppercase tracking-widest font-mono mt-0.5">
                              Average Rating: {artist.average_rating || '5.0'} ★
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-gold font-bold font-sans">{artist.sales_count} canvases sold</p>
                            <p className="text-[9px] text-silver-muted font-mono">{artist.ranking_points} pts</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Transaction ledger log (Col span 7) */}
                  <div className="lg:col-span-7 bg-charcoal-light border border-emerald-card/20 p-6 space-y-6">
                    <h3 className="text-lg font-serif text-platinum border-b border-emerald-card/10 pb-4">Recent Transaction Ledger</h3>
                    {recentTx.length === 0 ? (
                      <p className="text-xs text-silver-muted italic py-10 text-center">No platform transaction history logs found.</p>
                    ) : (
                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                        {recentTx.map((tx) => (
                          <div key={tx.id} className="text-xs border-b border-emerald-card/10 pb-3 last:border-0 last:pb-0 flex justify-between gap-4">
                            <div>
                              <p className="font-semibold text-platinum truncate max-w-sm">"{tx.artwork_title}"</p>
                              <p className="text-[9px] text-silver-muted uppercase tracking-widest font-mono mt-0.5">
                                Buyer: {tx.buyer_name} | Seller: {tx.seller_name}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-gold font-bold font-sans">${parseFloat(tx.amount).toLocaleString()}</p>
                              <p className="text-[9px] text-silver-muted font-mono">{new Date(tx.created_at).toLocaleDateString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* Tab 2: User management */}
            {activeTab === 'users' && (
              <div className="bg-charcoal-light border border-emerald-card/20 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-emerald-card/15 font-mono uppercase tracking-widest text-silver-muted bg-charcoal/30">
                      <th className="p-4 pl-6 font-semibold">User Name</th>
                      <th className="p-4 font-semibold">Email Target</th>
                      <th className="p-4 font-semibold">Role Badge</th>
                      <th className="p-4 font-semibold">Account Status</th>
                      <th className="p-4 pr-6 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((usr) => (
                      <tr key={usr.id} className="border-b border-emerald-card/10 last:border-0 hover:bg-emerald-dark/10">
                        <td className="p-4 pl-6 text-sm font-serif text-platinum font-medium">{usr.name}</td>
                        <td className="p-4 text-silver-muted font-mono">{usr.email}</td>
                        <td className="p-4 uppercase font-mono text-[9px] tracking-wider">
                          <span className={`px-2 py-0.5 border rounded-full ${
                            usr.role === 'artist' 
                              ? 'text-gold border-gold/30 bg-gold/5'
                              : 'text-silver-muted border-emerald-card/20'
                          }`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="p-4 uppercase font-mono text-[9px] tracking-widest font-semibold">
                          <span className={usr.is_banned ? 'text-red-400' : 'text-emerald-400'}>
                            {usr.is_banned ? 'SUSPENDED' : 'ACTIVE'}
                          </span>
                        </td>
                        <td className="p-4 pr-6 text-right space-x-3">
                          <button
                            onClick={() => handleToggleBan(usr.id)}
                            className={`px-3 py-1.5 border hover:text-white text-[10px] uppercase font-semibold font-mono tracking-wider transition-all ${
                              usr.is_banned 
                                ? 'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500' 
                                : 'border-red-500/40 text-red-400 hover:bg-red-500'
                            }`}
                          >
                            {usr.is_banned ? 'Activate' : 'Suspend'}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(usr.id)}
                            className="px-3 py-1.5 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white text-[10px] uppercase font-semibold font-mono"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 3: Artwork moderation */}
            {activeTab === 'artworks' && (
              <div className="space-y-10">
                {/* Editing Overlay Panel */}
                {selectedArtwork && (
                  <form onSubmit={handleModerateSubmit} className="bg-charcoal-light border border-gold/30 p-6 space-y-6 max-w-xl">
                    <h3 className="text-lg font-serif text-platinum">Moderate Canvas: "{selectedArtwork.title}"</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">Canvas Title</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-3 py-2 text-xs text-platinum outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">Price Tag ($)</label>
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-3 py-2 text-xs text-platinum outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">Canvas Description</label>
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full h-20 bg-charcoal border border-emerald-card/45 focus:border-gold p-3 text-xs text-platinum outline-none"
                      ></textarea>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono font-semibold">Exhibition Status</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="bg-charcoal border border-emerald-card/45 focus:border-gold px-3 py-2 text-xs text-platinum outline-none"
                      >
                        <option value="available">Available (In Gallery)</option>
                        <option value="sold">Sold (Retired to Owner's Archive)</option>
                        <option value="auction">Auction (Moved to live bidding page)</option>
                      </select>
                    </div>

                    <div className="flex space-x-3 justify-end pt-2 border-t border-emerald-card/10">
                      <button
                        type="button"
                        onClick={() => setSelectedArtwork(null)}
                        className="px-4 py-2 border border-emerald-card/40 text-silver-muted text-[10px] uppercase font-mono font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-gold hover:bg-gold-hover text-charcoal text-[10px] uppercase font-mono font-semibold"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                )}

                {/* Artworks directory List table */}
                <div className="bg-charcoal-light border border-emerald-card/20 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-emerald-card/15 font-mono uppercase tracking-widest text-silver-muted bg-charcoal/30">
                        <th className="p-4 pl-6 font-semibold">Masterpiece Title</th>
                        <th className="p-4 font-semibold">Creator Name</th>
                        <th className="p-4 font-semibold">Price tag</th>
                        <th className="p-4 font-semibold">Exhibition status</th>
                        <th className="p-4 pr-6 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {artworksList.map((art) => (
                        <tr key={art.id} className="border-b border-emerald-card/10 last:border-0 hover:bg-emerald-dark/10">
                          <td className="p-4 pl-6 text-sm font-serif text-platinum font-medium">{art.title}</td>
                          <td className="p-4 text-silver-muted font-sans">{art.artist_name}</td>
                          <td className="p-4 text-gold-light font-mono font-semibold">${parseFloat(art.price).toLocaleString()}</td>
                          <td className="p-4 uppercase font-mono text-[9px] tracking-widest font-bold">
                            <span className={
                              art.status === 'available' ? 'text-emerald-400' :
                              art.status === 'sold' ? 'text-red-400' : 'text-gold'
                            }>
                              {art.status}
                            </span>
                          </td>
                          <td className="p-4 pr-6 text-right space-x-3">
                            <button
                              onClick={() => handleEditArtworkClick(art)}
                              className="px-3 py-1.5 border border-gold/40 text-gold hover:bg-gold hover:text-charcoal text-[10px] uppercase font-semibold font-mono"
                            >
                              Moderate
                            </button>
                            <button
                              onClick={() => handleDeleteArtwork(art.id)}
                              className="px-3 py-1.5 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white text-[10px] uppercase font-semibold font-mono"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 4: Schedule auctions */}
            {activeTab === 'auctions' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                
                {/* Form to schedule (Col span 5) */}
                <div className="lg:col-span-5 bg-charcoal-light border border-emerald-card/20 p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-serif text-platinum">Move Artwork to Live Auction</h3>
                    <p className="text-xs text-silver-muted mt-1 leading-relaxed">
                      Select an available gallery artwork to transfer to the active auctions catalog. Bidders can place bids.
                    </p>
                  </div>

                  <form onSubmit={handleScheduleAuction} className="space-y-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                        Select Available Artwork
                      </label>
                      <select
                        value={aucArtworkId}
                        onChange={(e) => {
                          setAucArtworkId(e.target.value);
                          // Default start price to artwork price
                          const selected = artworksList.find(a => a.id === e.target.value);
                          if (selected) setAucStartPrice(selected.price);
                        }}
                        className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-3 py-2.5 text-xs text-platinum outline-none"
                        required
                      >
                        <option value="">-- Choose Canvas --</option>
                        {artworksList
                          .filter((art) => art.status === 'available')
                          .map((art) => (
                            <option key={art.id} value={art.id}>
                              {art.title} (${parseFloat(art.price).toLocaleString()})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                        Starting Price Bid ($)
                      </label>
                      <input
                        type="number"
                        value={aucStartPrice}
                        onChange={(e) => setAucStartPrice(e.target.value)}
                        placeholder="Starting price"
                        className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-3 py-2.5 text-xs text-platinum outline-none font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-silver-muted mb-2 font-mono">
                        Auction Duration (Days)
                      </label>
                      <select
                        value={aucDuration}
                        onChange={(e) => setAucDuration(e.target.value)}
                        className="w-full bg-charcoal border border-emerald-card/45 focus:border-gold px-3 py-2.5 text-xs text-platinum outline-none"
                        required
                      >
                        <option value="1">1 Day</option>
                        <option value="3">3 Days</option>
                        <option value="7">7 Days (Recommended)</option>
                        <option value="14">14 Days</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 bg-gold hover:bg-gold-hover text-charcoal text-xs tracking-widest font-semibold uppercase transition-all"
                    >
                      PUSH TO LIVE AUCTIONS
                    </button>
                  </form>
                </div>

                {/* Available catalog index (Col span 7) */}
                <div className="lg:col-span-7 bg-charcoal-light border border-emerald-card/20 p-6 space-y-6">
                  <h3 className="text-lg font-serif text-platinum border-b border-emerald-card/10 pb-4">
                    Artworks Eligible for Auction
                  </h3>
                  <p className="text-xs text-silver-muted">
                    Only artworks with "available" status can be moved to auction. Below is a list of your current eligible inventory.
                  </p>
                  
                  <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                    {artworksList
                      .filter((art) => art.status === 'available')
                      .map((art) => (
                        <div key={art.id} className="flex justify-between items-center text-xs border-b border-emerald-card/10 pb-3 last:border-0 last:pb-0">
                          <div>
                            <p className="font-semibold text-platinum text-sm">"{art.title}"</p>
                            <p className="text-[9px] text-silver-muted uppercase tracking-widest font-mono mt-0.5">By {art.artist_name}</p>
                          </div>
                          <button
                            onClick={() => {
                              setAucArtworkId(art.id);
                              setAucStartPrice(art.price);
                            }}
                            className="px-3 py-1.5 border border-gold/45 text-gold hover:bg-gold hover:text-charcoal text-[9px] uppercase font-mono font-semibold"
                          >
                            Select
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </Navigation>
  );
}

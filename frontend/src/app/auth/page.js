'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import Navigation from '../../components/Navigation';

export default function AuthPage() {
  const { user, login, register, loading } = useAuth();
  const router = useRouter();
  
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('customer'); // customer or artist
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/gallery');
      }
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!email || !password) {
      setFormError('Please enter email and password.');
      return;
    }

    if (isRegister) {
      if (!name) {
        setFormError('Name is required for registration.');
        return;
      }
      
      const res = await register(name, email, password, role);
      if (res.success) {
        setFormSuccess('Registration successful! Opening gallery...');
      } else {
        setFormError(res.message || 'Registration failed.');
      }
    } else {
      const res = await login(email, password);
      if (res.success) {
        setFormSuccess('Login successful! Welcome back...');
      } else {
        setFormError(res.message || 'Invalid email or password.');
      }
    }
  };

  return (
    <Navigation>
      <div className="flex-grow flex items-center justify-center py-16 px-6 relative bg-charcoal">
        
        {/* Soft background vignette / spotlight effect */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-card/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 left-1/3 -translate-y-1/2 w-[300px] h-[300px] bg-gold/5 rounded-full blur-[90px] pointer-events-none"></div>

        <div className="w-full max-w-md bg-charcoal-light border border-emerald-card/30 p-8 md:p-10 shadow-2xl relative z-10 animate-fade-in">
          
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif tracking-widest text-gold mb-2 font-light">
              {isRegister ? 'JOIN THE LEAGUE' : 'MEMBERSHIP ACCESS'}
            </h2>
            <p className="text-xs text-silver-muted tracking-widest uppercase">
              {isRegister ? 'Create an art gallery account' : 'Enter the private collection halls'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs tracking-wider rounded font-mono">
                {formError}
              </div>
            )}
            
            {formSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-gold/30 text-gold-light text-xs tracking-wider rounded font-sans">
                {formSuccess}
              </div>
            )}

            {isRegister && (
              <div>
                <label className="block text-xs uppercase tracking-widest text-silver-muted mb-2 font-mono">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vincent van Gogh"
                  className="w-full bg-charcoal border border-emerald-card/40 focus:border-gold px-4 py-3 text-sm text-platinum outline-none transition-all rounded-none"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-widest text-silver-muted mb-2 font-mono">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@example.com"
                className="w-full bg-charcoal border border-emerald-card/40 focus:border-gold px-4 py-3 text-sm text-platinum outline-none transition-all rounded-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-silver-muted mb-2 font-mono">
                Secret Phrase (Password)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-charcoal border border-emerald-card/40 focus:border-gold px-4 py-3 text-sm text-platinum outline-none transition-all rounded-none"
                required
              />
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs uppercase tracking-widest text-silver-muted mb-2 font-mono">
                  Exhibition Role
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`py-3 text-xs tracking-widest uppercase border transition-all ${
                      role === 'customer'
                        ? 'border-gold text-gold bg-emerald-card/10'
                        : 'border-emerald-card/30 text-silver-muted hover:border-silver-muted'
                    }`}
                  >
                    ART COLLECTOR
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('artist')}
                    className={`py-3 text-xs tracking-widest uppercase border transition-all ${
                      role === 'artist'
                        ? 'border-gold text-gold bg-emerald-card/10'
                        : 'border-emerald-card/30 text-silver-muted hover:border-silver-muted'
                    }`}
                  >
                    CREATOR / ARTIST
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full gold-gradient hover:bg-gold-hover text-charcoal py-3.5 text-xs font-semibold tracking-widest uppercase transition-all duration-300 font-sans shadow-lg"
            >
              {loading ? 'PROCESSING...' : isRegister ? 'CREATE ACCOUNT' : 'ENTER EXHIBITION'}
            </button>
          </form>

          {/* Toggle Toggle Link */}
          <div className="mt-8 text-center pt-4 border-t border-emerald-card/15">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setFormError('');
                setFormSuccess('');
              }}
              className="text-xs text-silver-muted tracking-widest hover:text-gold uppercase transition-all font-mono"
            >
              {isRegister ? 'Already have credentials? Sign In' : "Don't have a membership? Sign Up"}
            </button>
          </div>

        </div>
      </div>
    </Navigation>
  );
}

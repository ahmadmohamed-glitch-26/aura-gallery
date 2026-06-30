import React from 'react';
import ArtworkClient from './ArtworkClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000/api';

// 1. Dynamic SEO Metadata Generation (Server-Side)
export async function generateMetadata({ params }) {
  const { id } = params;
  
  try {
    const res = await fetch(`${BACKEND_URL}/artworks/${id}`, { cache: 'no-store' });
    const data = await res.json();

    if (!data.success || !data.artwork) {
      return {
        title: 'Masterpiece Details | Aura Gallery',
        description: 'Exquisite 1-of-1 fine art exhibition.',
      };
    }

    const artwork = data.artwork;
    const cleanDesc = artwork.description 
      ? artwork.description.substring(0, 160)
      : `Exquisite 1-of-1 physical masterpiece titled "${artwork.title}" by expert creator ${artwork.artist_name}.`;

    return {
      title: `${artwork.title} – By ${artwork.artist_name} | Aura Gallery`,
      description: cleanDesc,
      openGraph: {
        title: `${artwork.title} – By ${artwork.artist_name}`,
        description: cleanDesc,
        images: [{ url: artwork.image_url, alt: artwork.title }],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${artwork.title} – By ${artwork.artist_name}`,
        description: cleanDesc,
        images: [artwork.image_url],
      },
    };
  } catch (error) {
    console.error('Server error generating dynamic SEO metadata:', error);
    return {
      title: 'Aura Gallery | Exquisite Fine Art',
      description: 'An exclusive collection of 1-of-1 masterpieces.',
    };
  }
}

// 2. Server Component Page entry point
export default async function ArtworkDetailPage({ params }) {
  const { id } = params;
  
  let initialArtwork = null;
  let initialRatings = [];
  let errorMsg = '';

  try {
    const res = await fetch(`${BACKEND_URL}/artworks/${id}`, { cache: 'no-store' });
    const data = await res.json();
    
    if (data.success) {
      initialArtwork = data.artwork;
      initialRatings = data.ratings || [];
    } else {
      errorMsg = data.message || 'Exhibition piece not found.';
    }
  } catch (err) {
    console.error('Error fetching artwork on Next.js server:', err);
    errorMsg = 'Unable to establish server-side connection to backend database.';
  }

  return (
    <ArtworkClient 
      artworkId={id} 
      initialArtwork={initialArtwork} 
      initialRatings={initialRatings} 
      errorMsg={errorMsg}
    />
  );
}

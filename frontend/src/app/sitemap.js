const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000/api';
const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000';

export default async function sitemap() {
  // Static routes
  const routes = ['', '/gallery', '/artists', '/auctions', '/about'].map((route) => ({
    url: `${FRONTEND_URL}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  try {
    // 1. Fetch dynamic artworks for Google Image indexing
    const artRes = await fetch(`${BACKEND_URL}/artworks`, { cache: 'no-store' });
    const artData = await artRes.json();
    
    let artworkUrls = [];
    if (artData.success && artData.artworks) {
      artworkUrls = artData.artworks.map((art) => ({
        url: `${FRONTEND_URL}/gallery/${art.id}`,
        lastModified: new Date(art.updated_at).toISOString(),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));
    }

    // 2. Fetch dynamic artist profile URLs
    const artistRes = await fetch(`${BACKEND_URL}/artists`, { cache: 'no-store' });
    const artistData = await artistRes.json();

    let artistUrls = [];
    if (artistData.success && artistData.artists) {
      artistUrls = artistData.artists.map((artist) => ({
        url: `${FRONTEND_URL}/artists/${artist.id}`,
        lastModified: new Date(artist.updated_at || new Date()).toISOString(),
        changeFrequency: 'weekly',
        priority: 0.6,
      }));
    }

    return [...routes, ...artworkUrls, ...artistUrls];
  } catch (error) {
    console.error('Error generating dynamic sitemap.xml:', error);
    // Return static routes as fallback
    return routes;
  }
}

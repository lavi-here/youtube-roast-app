/**
 * Build a concise, structured summary of a user's YouTube footprint
 * suitable for sending to the Gemini API prompt.
 */
export function buildYouTubeSummary(data = {}) {
  const likedVideos = Array.isArray(data.likedVideos) ? data.likedVideos : [];
  const subscriptions = Array.isArray(data.subscriptions) ? data.subscriptions : [];
  const playlists = Array.isArray(data.playlists) ? data.playlists : [];

  const channelCounts = {};
  const categoryCounts = {};
  for (const v of likedVideos) {
    if (v.channel) channelCounts[v.channel] = (channelCounts[v.channel] || 0) + 1;
    if (v.category) categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
  }

  const topChannels = Object.entries(channelCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  const totalPlaylistItems = playlists.reduce((sum, p) => sum + (Number(p.itemCount) || 0), 0);

  return {
    channelTitle: data.channelTitle || 'Anonymous Viewer',
    stats: {
      likedCount: likedVideos.length,
      subscriptionCount: subscriptions.length,
      playlistCount: playlists.length,
      totalPlaylistItems,
    },
    topChannels,
    topCategories,
    recentLikedTitles: likedVideos.slice(0, 15).map(v => `${v.title} (${v.channel || 'Unknown'})`),
    subscriptionNames: subscriptions.slice(0, 20).map(s => s.title),
    playlistNames: playlists.slice(0, 12).map(p => `${p.title} [${p.itemCount ?? 0} videos]`),
  };
}

/**
 * Fetch liked videos, subscriptions, and playlists using the authenticated
 * user's Google OAuth access token via YouTube Data API v3.
 */
export async function fetchYouTubeUserData(accessToken) {
  const headers = { Authorization: `Bearer ${accessToken}` };

  async function ytGet(path, params) {
    const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
    const res = await fetch(url, { headers });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`YouTube API (${path}) failed with ${res.status}: ${errBody.slice(0, 200)}`);
    }
    return res.json();
  }

  const [channelRes, likedRes, subsRes, playlistsRes] = await Promise.all([
    ytGet('channels', { part: 'snippet', mine: true }),
    ytGet('videos', { part: 'snippet,contentDetails', myRating: 'like', maxResults: 25 }),
    ytGet('subscriptions', { part: 'snippet', mine: true, maxResults: 25 }),
    ytGet('playlists', { part: 'snippet,contentDetails', mine: true, maxResults: 20 }),
  ]);

  const channelTitle = channelRes.items?.[0]?.snippet?.title || 'YouTube User';

  const likedVideos = (likedRes.items || []).map(item => ({
    id: item.id,
    title: item.snippet?.title || 'Untitled',
    channel: item.snippet?.channelTitle || 'Unknown',
    category: item.snippet?.categoryId || 'General',
    thumbnail: item.snippet?.thumbnails?.medium?.url || '',
    publishedAt: item.snippet?.publishedAt || '',
  }));

  const subscriptions = (subsRes.items || []).map(item => ({
    title: item.snippet?.title || 'Unknown Channel',
    description: (item.snippet?.description || '').slice(0, 120),
    thumbnail: item.snippet?.thumbnails?.default?.url || '',
  }));

  const playlists = (playlistsRes.items || []).map(item => ({
    title: item.snippet?.title || 'Untitled Playlist',
    itemCount: item.contentDetails?.itemCount ?? 0,
    thumbnail: item.snippet?.thumbnails?.medium?.url || '',
  }));

  return {
    channelTitle,
    likedVideos,
    subscriptions,
    playlists,
  };
}

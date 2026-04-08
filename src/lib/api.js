

export async function fetchSpotifyPlaylists(accessToken) {
  const playlists = [];
  let url = 'https://api.spotify.com/v1/me/playlists?limit=50';

  while (url) {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`Spotify API error: ${res.status} — ${err.error?.message || 'Unknown'}`);
    }

    const data = await res.json();
    playlists.push(...data.items);
    url = data.next; 
  }

  return playlists.map((p) => ({
    id: p.id,
    title: p.name,
    type: 'playlist',
    itemCount: p.tracks.total,
    thumbnail: p.images?.[0]?.url || '',
    description: p.description || '',
    color: '#1DB954',
    externalUrl: p.external_urls?.spotify,
    platform: 'spotify',
  }));
}

export async function fetchSpotifyPlaylistTracks(accessToken, playlistId) {
  const tracks = [];
  let url = `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=100`;

  while (url) {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) throw new Error(`Spotify tracks error: ${res.status}`);
    const data = await res.json();

    for (const item of data.items) {
      const t = item.track;
      if (!t) continue;
      tracks.push({
        id: t.id,
        title: t.name,
        artist: t.artists.map((a) => a.name).join(', '),
        album: t.album?.name || '',
        duration: Math.round(t.duration_ms / 1000),
        thumb: t.album?.images?.[t.album.images.length - 1]?.url || '',
        previewUrl: t.preview_url || null,
        isrc: t.external_ids?.isrc || null,
        platform: 'spotify',
      });
    }
    url = data.next;
  }

  return tracks;
}

export async function searchSpotifyTrack(accessToken, query) {
  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=5`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;

  const data = await res.json();
  const track = data.tracks?.items?.[0];
  if (!track) return null;

  return {
    id: track.id,
    uri: track.uri,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
  };
}

export async function createSpotifyPlaylist(accessToken, userId, name, trackUris) {
  
  const createRes = await fetch(`https://api.spotify.com/v1/users/${userId}/playlists`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      description: 'Migrated by Migrify',
      public: false,
    }),
  });
  if (!createRes.ok) throw new Error(`Failed to create Spotify playlist: ${createRes.status}`);
  const playlist = await createRes.json();

  for (let i = 0; i < trackUris.length; i += 100) {
    const batch = trackUris.slice(i, i + 100);
    await fetch(`https://api.spotify.com/v1/playlists/${playlist.id}/tracks`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ uris: batch }),
    });
  }

  return playlist;
}

export async function getSpotifyProfile(accessToken) {
  const res = await fetch('https://api.spotify.com/v1/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Spotify profile error: ${res.status}`);
  return res.json();
}

export async function fetchYouTubePlaylists(accessToken) {
  const playlists = [];
  let pageToken = '';

  do {
    const url = `https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&mine=true&maxResults=50${
      pageToken ? `&pageToken=${pageToken}` : ''
    }`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`YouTube API error: ${res.status} — ${err.error?.message || 'Unknown'}`);
    }

    const data = await res.json();
    playlists.push(...data.items);
    pageToken = data.nextPageToken || '';
  } while (pageToken);

  return playlists.map((p) => ({
    id: p.id,
    title: p.snippet.title,
    type: 'playlist',
    itemCount: p.contentDetails.itemCount,
    thumbnail: p.snippet.thumbnails?.medium?.url || p.snippet.thumbnails?.default?.url || '',
    description: p.snippet.description || '',
    color: '#FF0000',
    platform: 'youtube-music',
  }));
}

export async function fetchYouTubePlaylistItems(accessToken, playlistId) {
  const items = [];
  let pageToken = '';

  do {
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${playlistId}&maxResults=50${
      pageToken ? `&pageToken=${pageToken}` : ''
    }`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) throw new Error(`YouTube playlist items error: ${res.status}`);
    const data = await res.json();

    for (const item of data.items) {
      const s = item.snippet;
      items.push({
        id: item.contentDetails.videoId,
        title: s.title,
        artist: s.videoOwnerChannelTitle?.replace(' - Topic', '') || 'Unknown',
        duration: 0, 
        thumb: s.thumbnails?.default?.url || '',
        platform: 'youtube-music',
      });
    }
    pageToken = data.nextPageToken || '';
  } while (pageToken);

  return items;
}

export async function searchYouTubeVideo(accessToken, query) {
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
    query
  )}&type=video&videoCategoryId=10&maxResults=5`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;

  const data = await res.json();
  const video = data.items?.[0];
  if (!video) return null;

  return {
    id: video.id.videoId,
    title: video.snippet.title,
    channelTitle: video.snippet.channelTitle,
  };
}

export async function createYouTubePlaylist(accessToken, title) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: { title, description: 'Migrated by Migrify' },
      status: { privacyStatus: 'private' },
    }),
  });

  if (!res.ok) throw new Error(`Failed to create YouTube playlist: ${res.status}`);
  return res.json();
}

export async function addVideoToYouTubePlaylist(accessToken, playlistId, videoId) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        playlistId,
        resourceId: {
          kind: 'youtube#video',
          videoId,
        },
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Failed to add video to playlist: ${res.status} — ${err.error?.message || ''}`);
  }
  return res.json();
}

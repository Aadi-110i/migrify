import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Terminal, XCircle } from 'lucide-react';
import ProgressRing from '../components/ProgressRing';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import {
  fetchSpotifyPlaylistTracks,
  fetchYouTubePlaylistItems,
  searchSpotifyTrack,
  searchYouTubeVideo,
  createSpotifyPlaylist,
  createYouTubePlaylist,
  addVideoToYouTubePlaylist,
  getSpotifyProfile,
} from '../lib/api';
import { mockMigrationItems } from '../data/mockData';
import './MigrationPage.css';

export default function MigrationPage({
  sourcePlatform,
  destinationPlatform,
  selectedItems = [],
  onComplete,
  onCancel,
}) {
  const { session, getProviderToken } = useAuth();
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [logs, setLogs] = useState([]);
  const [isDone, setIsDone] = useState(false);
  const [currentItemName, setCurrentItemName] = useState('');
  const logRef = useRef(null);
  const cancelledRef = useRef(false);

  const addLog = useCallback((entry) => {
    setLogs((prev) => [...prev, entry]);
  }, []);

  const makeLogEntry = (item, status, note = '') => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const statusIcon = status === 'success' ? '✅' : status === 'partial' ? '⚠️' : '❌';
    const statusLabel = status === 'success' ? 'Matched' : status === 'partial' ? 'Partial' : 'Failed';
    return { time, status, icon: statusIcon, label: statusLabel, name: item, note: note ? ` (${note})` : '' };
  };

  useEffect(() => {
    const sourceToken = getProviderToken(sourcePlatform === 'youtube-music' ? 'google' : sourcePlatform);
    const destProvider = destinationPlatform === 'youtube-music' ? 'google' : destinationPlatform;
    const destToken = getProviderToken(destProvider);

    if (!sourceToken || !destToken) {
      console.warn('Missing provider tokens, running mock migration.');
      runMockMigration();
      return;
    }

    runRealMigration(sourceToken, destToken);
  }, []);

  const runMockMigration = () => {
    const totalItems = mockMigrationItems.length;
    let index = 0;

    const interval = setInterval(() => {
      if (cancelledRef.current || index >= totalItems) {
        clearInterval(interval);
        if (!cancelledRef.current) setIsDone(true);
        return;
      }

      const item = mockMigrationItems[index];
      addLog(makeLogEntry(`${item.name} - ${item.artist}`, item.status, item.note || ''));
      index++;
      setCurrentIndex(index);
      setProgress((index / totalItems) * 100);
      setCurrentItemName(index < totalItems ? mockMigrationItems[index]?.name : 'Complete!');
    }, 400);

    return () => clearInterval(interval);
  };

  const runRealMigration = async (sourceToken, destToken) => {
    try {
      
      let allTracks = [];

      for (const playlistId of selectedItems) {
        try {
          let tracks;
          if (sourcePlatform === 'spotify') {
            tracks = await fetchSpotifyPlaylistTracks(sourceToken, playlistId);
          } else if (sourcePlatform === 'youtube-music') {
            tracks = await fetchYouTubePlaylistItems(sourceToken, playlistId);
          }
          if (tracks) allTracks.push(...tracks);
        } catch (err) {
          addLog(makeLogEntry(`Playlist ${playlistId}`, 'failed', `Could not read: ${err.message}`));
        }
      }

      if (allTracks.length === 0) {
        addLog(makeLogEntry('Migration', 'failed', 'No tracks found in selected playlists'));
        setIsDone(true);
        return;
      }

      const totalTracks = allTracks.length;

      let destPlaylistId;
      const playlistName = `Migrify Import — ${new Date().toLocaleDateString()}`;

      if (destinationPlatform === 'spotify') {
        const profile = await getSpotifyProfile(destToken);
        const playlist = await createSpotifyPlaylist(destToken, profile.id, playlistName, []);
        destPlaylistId = playlist.id;
        addLog(makeLogEntry(`Created "${playlistName}" on Spotify`, 'success'));
      } else if (destinationPlatform === 'youtube-music') {
        const playlist = await createYouTubePlaylist(destToken, playlistName);
        destPlaylistId = playlist.id;
        addLog(makeLogEntry(`Created "${playlistName}" on YouTube`, 'success'));
      }

      const matchedUris = []; 

      for (let i = 0; i < totalTracks; i++) {
        if (cancelledRef.current) break;

        const track = allTracks[i];
        const query = `${track.title} ${track.artist}`;
        setCurrentIndex(i + 1);
        setCurrentItemName(track.title);
        setProgress(((i + 1) / totalTracks) * 100);

        try {
          if (destinationPlatform === 'spotify') {
            const match = await searchSpotifyTrack(destToken, query);
            if (match) {
              matchedUris.push(match.uri);
              addLog(makeLogEntry(`${track.title} - ${track.artist}`, 'success'));
            } else {
              addLog(makeLogEntry(`${track.title} - ${track.artist}`, 'failed', 'No match found on Spotify'));
            }
          } else if (destinationPlatform === 'youtube-music') {
            const match = await searchYouTubeVideo(destToken, query);
            if (match) {
              await addVideoToYouTubePlaylist(destToken, destPlaylistId, match.id);
              addLog(makeLogEntry(`${track.title} - ${track.artist}`, 'success'));
            } else {
              addLog(makeLogEntry(`${track.title} - ${track.artist}`, 'failed', 'No match found on YouTube'));
            }
          }
        } catch (err) {
          addLog(makeLogEntry(`${track.title} - ${track.artist}`, 'failed', err.message));
        }

        await new Promise((r) => setTimeout(r, 200));
      }

      if (destinationPlatform === 'spotify' && matchedUris.length > 0 && destPlaylistId) {
        try {
          for (let i = 0; i < matchedUris.length; i += 100) {
            const batch = matchedUris.slice(i, i + 100);
            await fetch(`https://api.spotify.com/v1/playlists/${destPlaylistId}/tracks`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${destToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ uris: batch }),
            });
          }
          addLog(makeLogEntry(`Added ${matchedUris.length} tracks to Spotify playlist`, 'success'));
        } catch (err) {
          addLog(makeLogEntry('Batch add to Spotify', 'failed', err.message));
        }
      }

      if (!cancelledRef.current) {
        setIsDone(true);
      }
    } catch (err) {
      console.error('Migration error:', err);
      addLog(makeLogEntry('Migration', 'failed', err.message));
      setIsDone(true);
    }
  };

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (isDone) {
      const timeout = setTimeout(() => onComplete(logs), 1500);
      return () => clearTimeout(timeout);
    }
  }, [isDone]);

  const handleCancel = () => {
    cancelledRef.current = true;
    onCancel();
  };

  return (
    <motion.div
      className="migration-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="migration-page__header">
        <h2 className="migration-page__title">Migrating Your Library</h2>
        <p className="migration-page__desc">
          {isDone ? 'Migration complete!' : `Processing tracks...`}
        </p>
      </div>

      <div className="migration-page__content">
        {}
        <div className="migration-page__progress-section">
          <ProgressRing
            progress={progress}
            size={240}
            strokeWidth={10}
            label={currentItemName ? `Matching: "${currentItemName}"` : 'Complete!'}
          />
          <div className="migration-page__stats">
            <div className="migration-page__stat">
              <span className="migration-page__stat-value">{logs.filter(l => l.status === 'success').length}</span>
              <span className="migration-page__stat-label">Matched</span>
            </div>
            <div className="migration-page__stat migration-page__stat--warning">
              <span className="migration-page__stat-value">{logs.filter(l => l.status === 'partial').length}</span>
              <span className="migration-page__stat-label">Partial</span>
            </div>
            <div className="migration-page__stat migration-page__stat--error">
              <span className="migration-page__stat-value">{logs.filter(l => l.status === 'failed').length}</span>
              <span className="migration-page__stat-label">Failed</span>
            </div>
          </div>
        </div>

        {}
        <div className="migration-page__terminal">
          <div className="migration-page__terminal-header">
            <Terminal size={14} />
            <span>Live Migration Log</span>
            <span className="migration-page__terminal-dot" />
          </div>
          <div className="migration-page__terminal-body" ref={logRef}>
            {logs.map((log, i) => (
              <div key={i} className={`migration-page__log-entry migration-page__log-entry--${log.status}`}>
                <span className="migration-page__log-time">[{log.time}]</span>
                <span className="migration-page__log-icon">{log.icon}</span>
                <span className="migration-page__log-label">{log.label}:</span>
                <span className="migration-page__log-name">{log.name}</span>
                {log.note && <span className="migration-page__log-note">{log.note}</span>}
              </div>
            ))}
            {!isDone && (
              <div className="migration-page__log-cursor">
                <span className="migration-page__cursor-blink">▊</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {}
      {!isDone && (
        <div className="migration-page__footer">
          <Button variant="danger" size="sm" icon={XCircle} onClick={handleCancel}>
            Cancel Migration
          </Button>
        </div>
      )}
    </motion.div>
  );
}

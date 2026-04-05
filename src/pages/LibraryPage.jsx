import { motion, AnimatePresence } from 'framer-motion';
import { Music2, ListMusic, Play, ChevronRight, Check, Clock } from 'lucide-react';
import './LibraryPage.css';

function formatTime(seconds) {
  if (!seconds) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function LibraryPage({ migratedLibrary, onPlayPlaylist }) {
  if (!migratedLibrary || migratedLibrary.length === 0) {
    return (
      <motion.div
        className="library-page library-page--empty"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="library-empty">
          <div className="library-empty__icon">
            <Music2 size={40} />
          </div>
          <h2 className="library-empty__title">Your library is empty</h2>
          <p className="library-empty__desc">
            Migrate a playlist to see your songs appear here.
          </p>
        </div>
      </motion.div>
    );
  }

  const totalSongs = migratedLibrary.reduce((sum, p) => sum + (p.songs?.length || 0), 0);

  return (
    <motion.div
      className="library-page"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="library-header">
        <div className="library-header__left">
          <div className="library-header__icon">
            <ListMusic size={28} />
          </div>
          <div>
            <h1 className="library-header__title">My Library</h1>
            <p className="library-header__subtitle">
              {migratedLibrary.length} playlists · {totalSongs} songs migrated
            </p>
          </div>
        </div>
        <div className="library-header__badge">
          <Check size={14} />
          Migration Complete
        </div>
      </div>

      {/* Playlists */}
      <div className="library-playlists">
        {migratedLibrary.map((playlist, pi) => (
          <motion.div
            key={playlist.id}
            className="library-playlist"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: pi * 0.05, duration: 0.35 }}
          >
            {/* Playlist Header */}
            <div className="playlist-header">
              <img
                src={playlist.thumbnail}
                alt={playlist.title}
                className="playlist-header__thumb"
              />
              <div className="playlist-header__info">
                <span className="playlist-header__type">{playlist.type}</span>
                <h2 className="playlist-header__title">{playlist.title}</h2>
                <p className="playlist-header__desc">{playlist.description}</p>
                <p className="playlist-header__meta">
                  {playlist.songs?.length || 0} songs available
                </p>
              </div>
              <button
                className="playlist-header__play"
                style={{ '--playlist-color': playlist.color || 'var(--color-primary)' }}
                onClick={() => onPlayPlaylist?.(playlist)}
              >
                <Play size={18} />
                Play
              </button>
            </div>

            {/* Song List */}
            <div className="playlist-songs">
              <div className="playlist-songs__header">
                <span className="playlist-songs__col playlist-songs__col--num">#</span>
                <span className="playlist-songs__col">Title</span>
                <span className="playlist-songs__col playlist-songs__col--time">
                  <Clock size={14} />
                </span>
              </div>
              {playlist.songs?.map((song, si) => (
                <motion.div
                  key={song.id}
                  className="song-row"
                  whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
                  onClick={() => onPlayPlaylist?.(playlist, si)}
                >
                  <span className="song-row__num">{si + 1}</span>
                  <div className="song-row__left">
                    <img src={song.thumb} alt="" className="song-row__thumb" />
                    <div className="song-row__info">
                      <span className="song-row__title">{song.title}</span>
                      <span className="song-row__artist">{song.artist}</span>
                    </div>
                  </div>
                  <span className="song-row__duration">{formatTime(song.duration)}</span>
                  <button
                    className="song-row__play-btn"
                    onClick={(e) => { e.stopPropagation(); onPlayPlaylist?.(playlist, si); }}
                    title="Play"
                  >
                    <Play size={14} />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

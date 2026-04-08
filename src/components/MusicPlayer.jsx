import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX,
  X, ChevronUp, ChevronDown, Radio, Music2, Shuffle, Repeat,
  ListMusic, Maximize2, Minimize2,
} from 'lucide-react';
import { mockLibrary } from '../data/mockData';
import './MusicPlayer.css';

const ADS = [
  { id: 'ad1', brand: 'Migrify Pro', tagline: 'Remove ads & get unlimited migrations', cta: 'Try Free for 30 Days', color: '#7C3AED', duration: 15 },
  { id: 'ad2', brand: 'SoundBoost', tagline: 'Enhance your audio quality by 10x', cta: 'Download Now', color: '#F43F5E', duration: 15 },
  { id: 'ad3', brand: 'MelodyMatch', tagline: 'AI-powered music recommendation', cta: 'Discover Your Sound', color: '#0EA5E9', duration: 15 },
];

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function MusicPlayer({ selectedItemIds = [], overridePlaylist = null, overrideStartIndex = 0 }) {
  
  const baseQueue = overridePlaylist 
    ? overridePlaylist.songs 
    : mockLibrary
        .filter(item => selectedItemIds.includes(item.id))
        .flatMap(item => item.songs || []);
        
  const playlist = baseQueue && baseQueue.length > 0 ? baseQueue : mockLibrary.flatMap(i => i.songs || []);

  const [isOpen, setIsOpen] = useState(false);
  const [dockPosition, setDockPosition] = useState({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isAd, setIsAd] = useState(false);
  const [currentAd, setCurrentAd] = useState(null);
  const [adCountdown, setAdCountdown] = useState(0);
  const [adProgress, setAdProgress] = useState(0);
  const [adSkipReady, setAdSkipReady] = useState(false);
  const [songsPlayed, setSongsPlayed] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef(null);
  const adTimerRef = useRef(null);
  const progressRef = useRef(null);
  const isDragging = useRef(false);
  const AD_INTERVAL = 3;

  const currentSong = playlist[currentIndex] || null;

  useEffect(() => {
    if (overridePlaylist) {
      setCurrentIndex(overrideStartIndex);
      setIsOpen(true);
      setIsPlaying(true);
      if (audioRef.current && overridePlaylist.songs[overrideStartIndex]) {
        audioRef.current.src = overridePlaylist.songs[overrideStartIndex].audioUrl;
        audioRef.current.play().catch(() => {});
      }
    }
  }, [overridePlaylist, overrideStartIndex]);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.volume = volume;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', () => setDuration(audio.duration));
    audio.addEventListener('ended', handleSongEnd);
    audio.addEventListener('loadstart', () => setIsLoading(true));
    audio.addEventListener('canplay', () => setIsLoading(false));
    audio.addEventListener('error', () => setIsLoading(false));

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', () => setDuration(audio.duration));
      audio.removeEventListener('ended', handleSongEnd);
      audio.removeEventListener('loadstart', () => setIsLoading(true));
      audio.removeEventListener('canplay', () => setIsLoading(false));
      audio.removeEventListener('error', () => setIsLoading(false));
      audio.pause();
    };
  }, []); 

  useEffect(() => {
    if (!audioRef.current || !currentSong || isAd) return;
    const audio = audioRef.current;

    if (audio.src !== currentSong.audioUrl) {
      audio.src = currentSong.audioUrl;
      audio.load();
      if (isPlaying) {
        audio.play().catch(() => {});
      }
    }
  }, [currentIndex, isAd, currentSong]);

  useEffect(() => {
    if ('mediaSession' in navigator && currentSong && !isAd) {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: 'Migrify Playlist',
        artwork: [
          { src: currentSong.thumb, sizes: '96x96', type: 'image/png' },
          { src: currentSong.thumb, sizes: '128x128', type: 'image/png' },
          { src: currentSong.thumb, sizes: '192x192', type: 'image/png' },
          { src: currentSong.thumb, sizes: '256x256', type: 'image/png' },
          { src: currentSong.thumb, sizes: '384x384', type: 'image/png' },
          { src: currentSong.thumb, sizes: '512x512', type: 'image/png' },
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
      navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
      navigator.mediaSession.setActionHandler('previoustrack', prevSong);
      navigator.mediaSession.setActionHandler('nexttrack', nextSong);
    }
  }, [currentSong, isAd]); 

  useEffect(() => {
    if ('mediaSession' in navigator && currentSong && !isAd && duration > 0) {
      try {
        navigator.mediaSession.setPositionState({
          duration: duration,
          playbackRate: 1,
          position: currentTime
        });
      } catch (e) {
        
      }
    }
  }, [currentTime, duration, currentSong, isAd]);

  useEffect(() => {
    if (!audioRef.current || isAd || !currentSong) return;
    if (isPlaying) {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, isAd]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const startAd = useCallback(() => {
    if (audioRef.current) audioRef.current.pause();
    const ad = ADS[Math.floor(Math.random() * ADS.length)];
    setIsAd(true);
    setCurrentAd(ad);
    setAdCountdown(ad.duration);
    setAdProgress(0);
    setAdSkipReady(false);

    const skipTimer = setTimeout(() => setAdSkipReady(true), 5000);

    let elapsed = 0;
    adTimerRef.current = setInterval(() => {
      elapsed += 1;
      setAdProgress((elapsed / ad.duration) * 100);
      setAdCountdown(ad.duration - elapsed);
      if (elapsed >= ad.duration) {
        clearInterval(adTimerRef.current);
        clearTimeout(skipTimer);
        setIsAd(false);
        setCurrentAd(null);
        
        if (audioRef.current && isPlaying) audioRef.current.play().catch(() => {});
      }
    }, 1000);
  }, [isPlaying]);

  const skipAd = () => {
    if (!adSkipReady) return;
    clearInterval(adTimerRef.current);
    setIsAd(false);
    setCurrentAd(null);
    if (audioRef.current && isPlaying) audioRef.current.play().catch(() => {});
  };

  const nextSong = useCallback(() => {
    if (isAd) return;
    const next = isShuffle
      ? Math.floor(Math.random() * playlist.length)
      : (currentIndex + 1) % playlist.length;
    setCurrentIndex(next);
    setProgress(0);
    setCurrentTime(0);
    const nextPlayed = songsPlayed + 1;
    setSongsPlayed(nextPlayed);
    if (nextPlayed % AD_INTERVAL === 0) startAd();
  }, [currentIndex, isAd, isShuffle, playlist.length, songsPlayed, startAd]);

  const prevSong = useCallback(() => {
    if (isAd) return;
    if (currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    setCurrentIndex(i => (i - 1 + playlist.length) % playlist.length);
    setProgress(0);
    setCurrentTime(0);
  }, [currentTime, isAd, playlist.length]);

  const handleSongEnd = useCallback(() => {
    nextSong();
  }, [nextSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.removeEventListener('ended', handleSongEnd);
    audio.addEventListener('ended', handleSongEnd);
  }, [handleSongEnd]);

  const openPlayer = () => {
    setIsOpen(true);
    if (!isPlaying && currentSong) {
        setIsPlaying(true);
        if (audioRef.current) {
            if (audioRef.current.src !== currentSong.audioUrl) {
                audioRef.current.src = currentSong.audioUrl;
            }
            audioRef.current.play().catch(() => {});
        }
    }
  };

  const togglePlay = (e) => {
    e?.stopPropagation();
    setIsPlaying(p => !p);
  };

  const jumpToSong = (idx) => {
    setCurrentIndex(idx);
    setProgress(0);
    setCurrentTime(0);
    setIsPlaying(true);
    setShowQueue(false);
  };

  const handleProgressClick = (e) => {
    if (isAd || !audioRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const newTime = pct * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(pct * 100);
  };

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    setIsMuted(v === 0);
  };

  if (!isOpen) {
    if (!currentSong) return null; 
    return (
      <motion.div
        className="player-docked"
        drag
        dragMomentum={false}
        initial={{ x: dockPosition.x, y: dockPosition.y + 80, opacity: 0 }}
        animate={{ x: dockPosition.x, y: dockPosition.y, opacity: 1 }}
        exit={{ x: dockPosition.x, y: dockPosition.y + 80, opacity: 0 }}
        onDragStart={() => { isDragging.current = true; }}
        onDragEnd={(e, info) => {
          setTimeout(() => { isDragging.current = false; }, 150);
          setDockPosition({
            x: dockPosition.x + info.offset.x,
            y: dockPosition.y + info.offset.y
          });
        }}
        transition={{ type: 'spring', stiffness: 250, damping: 25 }}
        onClick={(e) => {
          if (isDragging.current) {
            e.stopPropagation();
            return;
          }
          openPlayer();
        }}
      >
          <div className="player-docked__left">
              <div className="player-docked__art">
                  <img src={currentSong.thumb} alt={currentSong.title} />
                  {isPlaying && <div className="player-docked__eq"> <span/><span/><span/> </div>}
              </div>
              <div className="player-docked__info">
                  <span className="player-docked__title">{currentSong.title}</span>
                  <span className="player-docked__artist">{currentSong.artist}</span>
              </div>
          </div>
          <div className="player-docked__right">
              <button className="player-docked__btn" onClick={(e) => { e.stopPropagation(); prevSong(); }}>
                  <SkipBack size={16} />
              </button>
              <button className="player-docked__btn" onClick={togglePlay}>
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button className="player-docked__btn" onClick={(e) => { e.stopPropagation(); nextSong(); }}>
                  <SkipForward size={16} />
              </button>
              <button className="player-docked__btn" onClick={(e) => { e.stopPropagation(); openPlayer(); }}>
                   <ChevronUp size={18} />
              </button>
          </div>
          {!isAd && (
          <div className="player-docked__progress">
            <div className="player-docked__progress-fill" style={{ width: `${progress}%` }} />
          </div>
          )}
      </motion.div>
    );
  }

  return (
    <div className="music-player-host">
      {}
      <AnimatePresence>
        {showQueue && (
          <motion.div
            className="player-queue"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="player-queue__header">
              <span className="player-queue__title">Your Migrated Playlist</span>
              <span className="player-queue__count">{playlist.length} songs</span>
              <button className="player-ctrl" onClick={() => setShowQueue(false)}>
                <ChevronDown size={18} />
              </button>
            </div>
            <div className="player-queue__list">
              {playlist.map((song, idx) => (
                <motion.div
                  key={song.id}
                  className={`queue-item ${idx === currentIndex && !isAd ? 'queue-item--active' : ''}`}
                  onClick={() => jumpToSong(idx)}
                  whileHover={{ x: 4 }}
                >
                  <img src={song.thumb} alt="" className="queue-item__thumb" />
                  <div className="queue-item__info">
                    <span className="queue-item__title">{song.title}</span>
                    <span className="queue-item__artist">{song.artist}</span>
                  </div>
                  <span className="queue-item__duration">{formatTime(song.duration)}</span>
                  {idx === currentIndex && !isAd && isPlaying && (
                    <div className="queue-item__playing">
                      <span /><span /><span />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {}
      <motion.div
        className="music-player"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 25 }}
      >
        {}
        <AnimatePresence>
          {isAd && currentAd && (
            <motion.div
              className="player-ad"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {isExpanded && (
                <div className="player-ad__content">
                  <div className="player-ad__badge">Advertisement</div>
                  <div className="player-ad__brand" style={{ color: currentAd.color }}>{currentAd.brand}</div>
                  <div className="player-ad__tagline">{currentAd.tagline}</div>
                  <button className="player-ad__cta" style={{ background: currentAd.color }}>{currentAd.cta}</button>
                </div>
              )}
              {!isExpanded && (
                <div className="player-ad__mini">
                  <Radio size={13} className="player-ad__icon" />
                  <span><strong>{currentAd.brand}</strong> — {currentAd.tagline}</span>
                </div>
              )}
              <div className="player-ad__countdown-row">
                {adSkipReady
                  ? <button className="player-ad__skip" onClick={skipAd}>Skip Ad →</button>
                  : <span className="player-ad__timer">Ad ends in {adCountdown}s</span>
                }
              </div>
              <div className="player-ad__progress">
                <div className="player-ad__progress-fill" style={{ width: `${adProgress}%`, background: currentAd.color }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {}
        {isExpanded && !isAd && currentSong && (
          <div className="player-expanded">
            <img src={currentSong.thumb} alt={currentSong.title} className="player-expanded__art" />
            <div className="player-expanded__info">
              <span className="player-expanded__title">{currentSong.title}</span>
              <span className="player-expanded__artist">{currentSong.artist}</span>
            </div>
            {}
            <div className="player-volume">
              <button className="player-ctrl" onClick={() => setIsMuted(m => !m)}>
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="player-volume__slider"
              />
            </div>
          </div>
        )}

        {}
        <div className="player-bar">
          {}
          <div className="player-bar__left">
            {currentSong && (
              <div className={`player-bar__art-wrapper ${isLoading ? 'player-bar__art-wrapper--loading' : ''}`}>
                <img
                  src={currentSong.thumb}
                  alt={currentSong.title}
                  className={`player-bar__art ${isPlaying && !isAd ? 'player-bar__art--spinning' : ''}`}
                />
              </div>
            )}
            <div className="player-bar__text">
              <span className="player-bar__title">
                {isAd ? (currentAd?.brand || 'Ad') : (currentSong?.title || 'No song')}
              </span>
              <span className="player-bar__artist">
                {isAd ? 'Advertisement' : (currentSong?.artist || 'Select a playlist')}
              </span>
            </div>
          </div>

          {}
          <div className="player-bar__controls">
            <button
              className={`player-ctrl ${isShuffle ? 'player-ctrl--active' : ''}`}
              onClick={() => setIsShuffle(s => !s)}
              title="Shuffle"
            >
              <Shuffle size={15} />
            </button>
            <button className="player-ctrl" onClick={prevSong} disabled={isAd}>
              <SkipBack size={18} />
            </button>
            <button className="player-ctrl player-ctrl--play" onClick={togglePlay} disabled={!currentSong}>
              {isLoading ? <span className="player-loading" /> : isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button className="player-ctrl" onClick={nextSong} disabled={isAd}>
              <SkipForward size={18} />
            </button>
            <button
              className={`player-ctrl ${isRepeat ? 'player-ctrl--active' : ''}`}
              onClick={() => setIsRepeat(r => !r)}
              title="Repeat"
            >
              <Repeat size={15} />
            </button>
          </div>

          {}
          <div className="player-bar__right">
            {!isAd && (
              <span className="player-bar__time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            )}
            <button className={`player-ctrl ${showQueue ? 'player-ctrl--active' : ''}`} onClick={() => setShowQueue(q => !q)} title="Queue">
              <ListMusic size={16} />
            </button>
            <button className="player-ctrl" onClick={() => setIsExpanded(e => !e)} title={isExpanded ? 'Collapse' : 'Expand'}>
              {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button className="player-ctrl player-ctrl--close" onClick={() => { setIsOpen(false); }}>
              <ChevronDown size={16} />
            </button>
          </div>
        </div>

        {}
        {!isAd && (
          <div className="player-progress" ref={progressRef} onClick={handleProgressClick}>
            <div className="player-progress__fill" style={{ width: `${progress}%` }} />
          </div>
        )}
      </motion.div>
    </div>
  );
}

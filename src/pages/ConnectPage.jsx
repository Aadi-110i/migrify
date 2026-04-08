import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Music, PlayCircle, Headphones, Film, Star, BookOpen, Tv, Disc3,
  Check, Loader2, ChevronDown, ArrowRight, Unplug, Shield,
} from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { platforms } from '../data/mockData';
import './ConnectPage.css';

const iconMap = { Music, PlayCircle, Headphones, Film, Star, BookOpen, Tv, Disc3 };

const PROVIDER_MAP = {
  'spotify': 'spotify',
  'youtube-music': 'google',
  
};

const SUPPORTED_PLATFORMS = new Set(['spotify', 'youtube-music']);

function PlatformCard({ platform, connected, loading, onConnect, onDisconnect, disabled }) {
  const Icon = iconMap[platform.icon];
  const isSupported = SUPPORTED_PLATFORMS.has(platform.id);

  return (
    <motion.div
      className={`platform-card ${connected ? 'platform-card--connected' : ''} ${loading ? 'platform-card--loading' : ''} ${!isSupported ? 'platform-card--unsupported' : ''}`}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={isSupported ? { scale: 1.01 } : {}}
      transition={{ duration: 0.2 }}
      style={{ '--brand-color': platform.color }}
    >
      <div className="platform-card__info">
        <div className="platform-card__icon-wrapper" style={{ background: connected ? `${platform.color}18` : undefined }}>
          <Icon size={22} style={{ color: connected ? platform.color : undefined }} />
        </div>
        <div className="platform-card__text">
          <span className="platform-card__name">{platform.name}</span>
          {connected && <span className="platform-card__handle">✓ Connected</span>}
          {loading && <span className="platform-card__status">Redirecting to {platform.name}...</span>}
          {!isSupported && !connected && <span className="platform-card__status">Coming soon</span>}
        </div>
      </div>
      <div className="platform-card__actions">
        {loading ? (
          <Loader2 size={18} className="platform-card__spinner" />
        ) : connected ? (
          <div className="platform-card__connected-actions">
            <div className="platform-card__check">
              <Check size={14} />
            </div>
            <button className="platform-card__disconnect" onClick={() => onDisconnect(platform.id)}>
              <Unplug size={14} />
            </button>
          </div>
        ) : isSupported ? (
          <Button variant="secondary" size="sm" onClick={() => onConnect(platform.id)} disabled={disabled}>
            Connect
          </Button>
        ) : (
          <Button variant="secondary" size="sm" disabled>
            Soon
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export default function ConnectPage({ onNext }) {
  const { session, isProviderLinked, signInWithProvider, linkProvider, identities } = useAuth();
  const [source, setSource] = useState(null);
  const [destination, setDestination] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const pendingId = sessionStorage.getItem('migrify_pending_connect_id');
    const pendingSide = sessionStorage.getItem('migrify_pending_connect_side');

    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const queryParams = new URLSearchParams(window.location.search);
    const errorMsg = hashParams.get('error_description') || queryParams.get('error_description');

    if (errorMsg) {
      
      window.history.replaceState(null, '', window.location.pathname);
      setError(`OAuth failed: ${errorMsg.replace(/\+/g, ' ')}`);
      sessionStorage.removeItem('migrify_pending_connect_id');
      sessionStorage.removeItem('migrify_pending_connect_side');
      return;
    }

    if (pendingId && pendingSide && session) {
      const provider = PROVIDER_MAP[pendingId];
      if (isProviderLinked(provider)) {
        if (pendingSide === 'source') setSource(pendingId);
        else setDestination(pendingId);
        
        sessionStorage.removeItem('migrify_pending_connect_id');
        sessionStorage.removeItem('migrify_pending_connect_side');
      }
    }
  }, [session, isProviderLinked, identities]);

  const handleConnect = async (platformId, side) => {
    const provider = PROVIDER_MAP[platformId];
    if (!provider) return;

    if (isProviderLinked(provider)) {
      if (side === 'source') setSource(platformId);
      else setDestination(platformId);
      return;
    }

    setLoadingId(platformId);
    setError(null);

    try {
      
      sessionStorage.setItem('migrify_pending_connect_id', platformId);
      sessionStorage.setItem('migrify_pending_connect_side', side);

      if (!session) {
        
        await signInWithProvider(provider);
      } else {
        
        await linkProvider(provider);
      }

      if (side === 'source') setSource(platformId);
      else setDestination(platformId);
    } catch (err) {
      console.error('OAuth connect error:', err);
      setError(`Failed to connect ${platformId}: ${err.message}`);
      setLoadingId(null);
      sessionStorage.removeItem('migrify_pending_connect_id');
      sessionStorage.removeItem('migrify_pending_connect_side');
    }
  };

  const disconnect = (id, side) => {
    if (side === 'source') setSource(null);
    else setDestination(null);
  };

  const spotifyLinked = isProviderLinked('spotify');
  const googleLinked = isProviderLinked('google');

  const isConnected = (platformId) => {
    const provider = PROVIDER_MAP[platformId];
    if (provider === 'spotify') return spotifyLinked && (source === platformId || destination === platformId);
    if (provider === 'google') return googleLinked && (source === platformId || destination === platformId);
    return false;
  };

  const canProceed = source && destination;

  return (
    <motion.div
      className="connect-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="connect-page__header">
        <h2 className="connect-page__title">Connect Your Platforms</h2>
        <p className="connect-page__desc">
          Select a source to migrate from and a destination to migrate to.
        </p>
        {session && (
          <div className="connect-page__auth-badge" style={{ display: 'flex', gap: '8px', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Shield size={14} />
              <span>Signed in securely via OAuth</span>
            </div>
            <span style={{ color: 'red', textDecoration: 'underline' }} onClick={() => {
              localStorage.clear();
              sessionStorage.clear();
              window.location.href = '/';
            }}>
              (Reset)
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="connect-page__error">
          {error}
        </div>
      )}

      <div className="connect-page__columns">
        {}
        <div className="connect-page__column">
          <div className="connect-page__column-header">
            <span className="connect-page__column-label">Source</span>
            <span className="connect-page__column-hint">Migrate from</span>
          </div>
          <div className="connect-page__card-stack">
            {platforms.map(p => (
              <PlatformCard
                key={p.id}
                platform={p}
                connected={source === p.id}
                loading={loadingId === p.id && !source}
                onConnect={(id) => handleConnect(id, 'source')}
                onDisconnect={(id) => disconnect(id, 'source')}
              />
            ))}
          </div>
        </div>

        {}
        <div className="connect-page__arrow">
          <div className="connect-page__arrow-line" />
          <ArrowRight size={20} />
          <div className="connect-page__arrow-line" />
        </div>

        {}
        <div className={`connect-page__column ${!source ? 'connect-page__column--disabled' : ''}`}>
          <div className="connect-page__column-header">
            <span className="connect-page__column-label">Destination</span>
            <span className="connect-page__column-hint">Migrate to</span>
          </div>
          <div className="connect-page__card-stack">
            {platforms.filter(p => p.id !== source).map(p => (
              <PlatformCard
                key={p.id}
                platform={p}
                connected={destination === p.id}
                loading={loadingId === p.id && !!source}
                onConnect={(id) => handleConnect(id, 'destination')}
                onDisconnect={(id) => disconnect(id, 'destination')}
              />
            ))}
          </div>
        </div>
      </div>

      {}
      <motion.div
        className="connect-page__footer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: canProceed ? 1 : 0.4, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          variant="primary"
          size="lg"
          iconRight={ArrowRight}
          disabled={!canProceed}
          onClick={() => onNext({ source, destination })}
        >
          Continue to Select Content
        </Button>
      </motion.div>
    </motion.div>
  );
}

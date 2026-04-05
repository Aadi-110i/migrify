import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Music, PlayCircle, Headphones, Film, Star, BookOpen, Tv, Disc3,
  Check, Loader2, ChevronDown, ArrowRight, Unplug,
} from 'lucide-react';
import Button from '../components/Button';
import { platforms, mockHandles } from '../data/mockData';
import './ConnectPage.css';

const iconMap = { Music, PlayCircle, Headphones, Film, Star, BookOpen, Tv, Disc3 };

function PlatformCard({ platform, connected, loading, onConnect, onDisconnect }) {
  const Icon = iconMap[platform.icon];
  const handle = mockHandles[platform.id];

  return (
    <motion.div
      className={`platform-card ${connected ? 'platform-card--connected' : ''} ${loading ? 'platform-card--loading' : ''}`}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
      style={{ '--brand-color': platform.color }}
    >
      <div className="platform-card__info">
        <div className="platform-card__icon-wrapper" style={{ background: connected ? `${platform.color}18` : undefined }}>
          <Icon size={22} style={{ color: connected ? platform.color : undefined }} />
        </div>
        <div className="platform-card__text">
          <span className="platform-card__name">{platform.name}</span>
          {connected && <span className="platform-card__handle">{handle}</span>}
          {loading && <span className="platform-card__status">Connecting...</span>}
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
        ) : (
          <Button variant="secondary" size="sm" onClick={() => onConnect(platform.id)}>
            Connect
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export default function ConnectPage({ onNext }) {
  const [source, setSource] = useState(null);
  const [destination, setDestination] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  const mockConnect = (id, side) => {
    setLoadingId(id);
    setTimeout(() => {
      if (side === 'source') setSource(id);
      else setDestination(id);
      setLoadingId(null);
    }, 1200);
  };

  const disconnect = (id, side) => {
    if (side === 'source') setSource(null);
    else setDestination(null);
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
      </div>

      <div className="connect-page__columns">
        {/* Source Column */}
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
                onConnect={(id) => mockConnect(id, 'source')}
                onDisconnect={(id) => disconnect(id, 'source')}
              />
            ))}
          </div>
        </div>

        {/* Arrow */}
        <div className="connect-page__arrow">
          <div className="connect-page__arrow-line" />
          <ArrowRight size={20} />
          <div className="connect-page__arrow-line" />
        </div>

        {/* Destination Column */}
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
                onConnect={(id) => mockConnect(id, 'destination')}
                onDisconnect={(id) => disconnect(id, 'destination')}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Continue */}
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

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, RotateCcw, Download, PartyPopper, AlertTriangle, Library } from 'lucide-react';
import StatusChip from '../components/StatusChip';
import Button from '../components/Button';
import './CompletePage.css';

const PLATFORM_URLS = {
  'spotify': 'https://open.spotify.com',
  'youtube-music': 'https://music.youtube.com',
  'apple-music': 'https://music.apple.com',
  'letterboxd': 'https://letterboxd.com',
  'imdb': 'https://www.imdb.com/watchlist',
  'goodreads': 'https://www.goodreads.com/review/list',
  'trakt': 'https://trakt.tv',
  'deezer': 'https://www.deezer.com',
};

const PLATFORM_NAMES = {
  'spotify': 'Spotify',
  'youtube-music': 'YouTube Music',
  'apple-music': 'Apple Music',
  'letterboxd': 'Letterboxd',
  'imdb': 'IMDb',
  'goodreads': 'Goodreads',
  'trakt': 'Trakt',
  'deezer': 'Deezer',
};

function Confetti({ count = 120 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#7C3AED', '#8B5CF6', '#C084FC', '#10B981', '#F59E0B', '#F43F5E', '#3B82F6', '#EC4899'];
    const particles = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: Math.random() * 8 + 4,
        h: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        vy: Math.random() * 3 + 2,
        vx: (Math.random() - 0.5) * 2,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
      });
    }

    let frame;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let allDone = true;

      particles.forEach(p => {
        if (p.y < canvas.height + 20) allDone = false;
        p.y += p.vy;
        p.x += p.vx;
        p.rotation += p.rotSpeed;
        p.opacity = Math.max(0, 1 - p.y / canvas.height);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (!allDone) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [count]);

  return <canvas ref={canvasRef} className="confetti-canvas" />;
}

export default function CompletePage({ migrationLogs, destinationPlatform, onRetry, onResolve, onViewLibrary }) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(t);
  }, []);

  const successCount = migrationLogs.filter(l => l.status === 'success').length;
  const partialCount = migrationLogs.filter(l => l.status === 'partial').length;
  const failedCount = migrationLogs.filter(l => l.status === 'failed').length;
  const total = migrationLogs.length;

  const downloadCSV = () => {
    const headers = 'Time,Status,Item,Note\n';
    const rows = migrationLogs.map(l => `${l.time},${l.label},${l.name},${l.note || ''}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'migration-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const platformUrl = PLATFORM_URLS[destinationPlatform] || 'https://google.com';
  const platformName = PLATFORM_NAMES[destinationPlatform] || 'Platform';

  const viewOnPlatform = () => {
    window.open(platformUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      className="complete-page"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {showConfetti && <Confetti />}

      <div className="complete-page__hero">
        <motion.div
          className="complete-page__icon"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
        >
          <PartyPopper size={40} />
        </motion.div>
        <h2 className="complete-page__title">Migration Complete!</h2>
        <p className="complete-page__desc">
          Successfully processed {total} items from your library.
        </p>
      </div>

      {/* Summary Card */}
      <motion.div
        className="complete-page__summary"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <h3 className="complete-page__summary-title">Migration Summary</h3>
        <div className="complete-page__chips">
          <StatusChip status="success" count={successCount} />
          <StatusChip status="partial" count={partialCount} />
          <StatusChip status="failed" count={failedCount} />
        </div>

        {/* Progress bar */}
        <div className="complete-page__bar">
          <div className="complete-page__bar-segment complete-page__bar-segment--success" style={{ width: `${(successCount / total) * 100}%` }} />
          <div className="complete-page__bar-segment complete-page__bar-segment--warning" style={{ width: `${(partialCount / total) * 100}%` }} />
          <div className="complete-page__bar-segment complete-page__bar-segment--error" style={{ width: `${(failedCount / total) * 100}%` }} />
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        className="complete-page__actions"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <Button variant="primary" icon={Library} onClick={onViewLibrary}>
          View My Library
        </Button>
        <Button variant="secondary" icon={ExternalLink} onClick={viewOnPlatform}>
          View on {platformName}
        </Button>
        {failedCount > 0 && (
          <Button variant="secondary" icon={AlertTriangle} onClick={onResolve}>
            Resolve {failedCount} Failed Items
          </Button>
        )}
        {failedCount > 0 && (
          <Button variant="ghost" icon={RotateCcw} onClick={onRetry}>
            Retry Failed
          </Button>
        )}
        <Button variant="ghost" icon={Download} onClick={downloadCSV}>
          Download Report (CSV)
        </Button>
      </motion.div>
    </motion.div>
  );
}

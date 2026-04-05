import { motion } from 'framer-motion';
import {
  ArrowRight, Zap, Shield, Cloud,
  Music, PlayCircle, Headphones, Film, Star, BookOpen, Tv, Disc3,
} from 'lucide-react';
import Button from '../components/Button';
import './LandingPage.css';

const platformLogos = [
  { name: 'Spotify', icon: Music, color: '#1DB954' },
  { name: 'YouTube Music', icon: PlayCircle, color: '#FF0000' },
  { name: 'Apple Music', icon: Headphones, color: '#FA243C' },
  { name: 'Letterboxd', icon: Film, color: '#00E054' },
  { name: 'IMDb', icon: Star, color: '#F5C518' },
  { name: 'Goodreads', icon: BookOpen, color: '#553B08' },
  { name: 'Trakt', icon: Tv, color: '#ED1C24' },
  { name: 'Deezer', icon: Disc3, color: '#A238FF' },
];

const trustItems = [
  { icon: Shield, title: 'OAuth2 Secure', desc: 'We never see your password' },
  { icon: Cloud, title: 'Zero Storage', desc: 'No data stored on our servers' },
  { icon: Zap, title: 'Lightning Fast', desc: 'Migrate thousands of items in seconds' },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export default function LandingPage({ onNext }) {
  return (
    <div className="landing">
      {/* Ambient background glow */}
      <div className="landing__glow" />

      <motion.div
        className="landing__hero"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="landing__badge" variants={itemVariants}>
          <Zap size={14} />
          Content Migration Platform
        </motion.div>

        <motion.h1 className="landing__title" variants={itemVariants}>
          Your content.
          <br />
          <span className="landing__title-accent">Any platform.</span>
        </motion.h1>

        <motion.p className="landing__subtitle" variants={itemVariants}>
          Migrate your playlists, watchlists, and reading lists in seconds.
          <br />
          No data left behind.
        </motion.p>

        <motion.div variants={itemVariants}>
          <Button
            variant="primary"
            size="lg"
            iconRight={ArrowRight}
            onClick={onNext}
            className="landing__cta"
          >
            Start Migrating
          </Button>
        </motion.div>
      </motion.div>

      {/* Platform Logos Marquee */}
      <motion.div
        className="landing__platforms"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
      >
        <p className="landing__platforms-label">Works with your favorite platforms</p>
        <div className="landing__marquee">
          <div className="landing__marquee-track">
            {[...platformLogos, ...platformLogos].map((p, i) => (
              <motion.div
                key={i}
                className="landing__platform-card"
                whileHover={{ scale: 1.08, backgroundColor: 'var(--color-surface-hover)' }}
                style={{ '--brand-color': p.color }}
              >
                <p.icon size={28} className="landing__platform-icon" />
                <span className="landing__platform-name">{p.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Trust Section */}
      <motion.div
        className="landing__trust"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        {trustItems.map((item, i) => (
          <div key={i} className="landing__trust-item">
            <div className="landing__trust-icon">
              <item.icon size={20} />
            </div>
            <div>
              <p className="landing__trust-title">{item.title}</p>
              <p className="landing__trust-desc">{item.desc}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

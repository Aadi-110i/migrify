import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Terminal, XCircle } from 'lucide-react';
import ProgressRing from '../components/ProgressRing';
import Button from '../components/Button';
import { mockMigrationItems } from '../data/mockData';
import './MigrationPage.css';

export default function MigrationPage({ onComplete, onCancel }) {
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [logs, setLogs] = useState([]);
  const [isDone, setIsDone] = useState(false);
  const logRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    const totalItems = mockMigrationItems.length;

    intervalRef.current = setInterval(() => {
      setCurrentIndex(prev => {
        const next = prev + 1;
        if (next > totalItems) {
          clearInterval(intervalRef.current);
          setIsDone(true);
          return prev;
        }

        const item = mockMigrationItems[prev];
        const now = new Date();
        const time = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

        const statusIcon = item.status === 'success' ? '✅' : item.status === 'partial' ? '⚠️' : '❌';
        const statusLabel = item.status === 'success' ? 'Matched' : item.status === 'partial' ? 'Partial' : 'Failed';
        const note = item.note ? ` (${item.note})` : '';

        setLogs(prevLogs => [
          ...prevLogs,
          {
            time,
            status: item.status,
            icon: statusIcon,
            label: statusLabel,
            name: `${item.name} - ${item.artist}`,
            note,
          },
        ]);

        setProgress((next / totalItems) * 100);
        return next;
      });
    }, 400);

    return () => clearInterval(intervalRef.current);
  }, []);

  // Auto-scroll terminal
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  // Auto-complete
  useEffect(() => {
    if (isDone) {
      const timeout = setTimeout(() => onComplete(logs), 1000);
      return () => clearTimeout(timeout);
    }
  }, [isDone]);

  const handleCancel = () => {
    clearInterval(intervalRef.current);
    onCancel();
  };

  const currentItem = currentIndex < mockMigrationItems.length
    ? mockMigrationItems[currentIndex]
    : null;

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
          {isDone ? 'Migration complete!' : `Processing ${mockMigrationItems.length} items...`}
        </p>
      </div>

      <div className="migration-page__content">
        {/* Progress Ring */}
        <div className="migration-page__progress-section">
          <ProgressRing
            progress={progress}
            size={240}
            strokeWidth={10}
            label={currentItem ? `Matching: "${currentItem.name}"` : 'Complete!'}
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

        {/* Live Terminal */}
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

      {/* Cancel */}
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

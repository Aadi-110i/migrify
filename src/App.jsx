import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Library } from 'lucide-react';
import StepIndicator from './components/StepIndicator';
import ResolutionDrawer from './components/ResolutionDrawer';
import MusicPlayer from './components/MusicPlayer';
import LandingPage from './pages/LandingPage';
import ConnectPage from './pages/ConnectPage';
import SelectContentPage from './pages/SelectContentPage';
import MigrationPage from './pages/MigrationPage';
import CompletePage from './pages/CompletePage';
import LibraryPage from './pages/LibraryPage';
import { mockLibrary } from './data/mockData';
import './App.css';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
};

export default function App() {
  const [step, setStep] = useState('landing');
  const [platforms, setPlatforms] = useState({ source: null, destination: null });
  const [selectedItems, setSelectedItems] = useState([]);
  const [migrationLogs, setMigrationLogs] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Library: accumulated migrated playlists
  const [migratedLibrary, setMigratedLibrary] = useState([]);
  const [playerPlaylist, setPlayerPlaylist] = useState(null);
  const [playerStartIndex, setPlayerStartIndex] = useState(0);

  const handleConnect = (data) => {
    setPlatforms(data);
    setStep('select');
  };

  const handleSelect = (items) => {
    setSelectedItems(items);
    setStep('migrate');
  };

  const handleMigrationComplete = (logs) => {
    setMigrationLogs(logs);
    // Save migrated playlists to library (merge, no duplicates)
    const newPlaylists = mockLibrary.filter(item => selectedItems.includes(item.id));
    setMigratedLibrary(prev => {
      const existingIds = new Set(prev.map(p => p.id));
      const fresh = newPlaylists.filter(p => !existingIds.has(p.id));
      return [...prev, ...fresh];
    });
    setStep('complete');
  };

  const handleCancel = () => setStep('select');
  const handleRetry = () => setStep('migrate');

  // Called from LibraryPage to play a specific playlist
  const handlePlayPlaylist = (playlist, startIndex = 0) => {
    setPlayerPlaylist(playlist);
    setPlayerStartIndex(startIndex);
  };

  const showHeader = step !== 'landing';
  const showLibraryNav = migratedLibrary.length > 0;

  return (
    <div className="app">
      {/* Header */}
      {showHeader && (
        <header className="app__header">
          <div className="app-container app__header-inner">
            <div className="app__logo" onClick={() => setStep('landing')}>
              <div className="app__logo-icon">M</div>
              <span className="app__logo-text">Migrify</span>
            </div>
            <StepIndicator currentStep={step} />
            <div className="app__header-actions">
              {showLibraryNav && (
                <button
                  className={`app__library-btn ${step === 'library' ? 'app__library-btn--active' : ''}`}
                  onClick={() => setStep(step === 'library' ? 'complete' : 'library')}
                  title="My Library"
                >
                  <Library size={17} />
                  <span>My Library</span>
                  <span className="app__library-count">{migratedLibrary.length}</span>
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`app__main ${step === 'landing' ? '' : 'app-container'}`}>
        <AnimatePresence mode="wait">
          {step === 'landing' && (
            <motion.div key="landing" {...pageTransition}>
              <LandingPage onNext={() => setStep('connect')} />
            </motion.div>
          )}
          {step === 'connect' && (
            <motion.div key="connect" {...pageTransition}>
              <ConnectPage onNext={handleConnect} />
            </motion.div>
          )}
          {step === 'select' && (
            <motion.div key="select" {...pageTransition}>
              <SelectContentPage onNext={handleSelect} />
            </motion.div>
          )}
          {step === 'migrate' && (
            <motion.div key="migrate" {...pageTransition}>
              <MigrationPage
                onComplete={handleMigrationComplete}
                onCancel={handleCancel}
              />
            </motion.div>
          )}
          {step === 'complete' && (
            <motion.div key="complete" {...pageTransition}>
              <CompletePage
                migrationLogs={migrationLogs}
                destinationPlatform={platforms.destination}
                migratedCount={migratedLibrary.length}
                onRetry={handleRetry}
                onResolve={() => setDrawerOpen(true)}
                onViewLibrary={() => setStep('library')}
              />
            </motion.div>
          )}
          {step === 'library' && (
            <motion.div key="library" {...pageTransition}>
              <LibraryPage
                migratedLibrary={migratedLibrary}
                onPlayPlaylist={handlePlayPlaylist}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Resolution Drawer */}
      <ResolutionDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        migrationLogs={migrationLogs}
      />

      {/* In-App Music Player */}
      <MusicPlayer
        selectedItemIds={selectedItems}
        overridePlaylist={playerPlaylist}
        overrideStartIndex={playerStartIndex}
      />
    </div>
  );
}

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
import { useAuth } from './context/AuthContext';
import { mockLibrary } from './data/mockData';
import './App.css';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
};

export default function App() {
  const { user } = useAuth();
  const [step, setStep] = useState(() => {
    const hasPendingConnect = typeof window !== 'undefined' && sessionStorage.getItem('migrify_pending_connect_id');
    const hasHashError = typeof window !== 'undefined' && window.location.hash.includes('error_description');
    const hasSearchError = typeof window !== 'undefined' && window.location.search.includes('error_description');
    
    if (hasPendingConnect || hasHashError || hasSearchError) return 'connect';
    return 'landing';
  });
  const [platforms, setPlatforms] = useState({ source: null, destination: null });
  const [selectedItems, setSelectedItems] = useState([]);
  const [migrationLogs, setMigrationLogs] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  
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

  const handlePlayPlaylist = (playlist, startIndex = 0) => {
    setPlayerPlaylist(playlist);
    setPlayerStartIndex(startIndex);
  };

  const showHeader = step !== 'landing';
  const showLibraryNav = migratedLibrary.length > 0;

  return (
    <div className="app">
      {}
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

      {}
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
              <SelectContentPage
                sourcePlatform={platforms.source}
                onNext={handleSelect}
              />
            </motion.div>
          )}
          {step === 'migrate' && (
            <motion.div key="migrate" {...pageTransition}>
              <MigrationPage
                sourcePlatform={platforms.source}
                destinationPlatform={platforms.destination}
                selectedItems={selectedItems}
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

      {}
      <ResolutionDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        migrationLogs={migrationLogs}
      />

      {}
      <MusicPlayer
        selectedItemIds={selectedItems}
        overridePlaylist={playerPlaylist}
        overrideStartIndex={playerStartIndex}
      />
    </div>
  );
}

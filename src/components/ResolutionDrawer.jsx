import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Check, AlertCircle, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import { mockMigrationItems, mockSearchResults } from '../data/mockData';
import './ResolutionDrawer.css';

export default function ResolutionDrawer({ isOpen, onClose, migrationLogs }) {
  const [searchQueries, setSearchQueries] = useState({});
  const [resolvedItems, setResolvedItems] = useState({});
  const [activeSearch, setActiveSearch] = useState(null);

  const failedItems = mockMigrationItems.filter(i => i.status === 'failed');

  const handleSearch = (itemName) => {
    setActiveSearch(activeSearch === itemName ? null : itemName);
  };

  const handleResolve = (itemName, result) => {
    setResolvedItems(prev => ({ ...prev, [itemName]: result }));
    setActiveSearch(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="resolution-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="resolution-drawer__header">
              <div>
                <h3 className="resolution-drawer__title">Resolve Failed Items</h3>
                <p className="resolution-drawer__desc">{failedItems.length} items need attention</p>
              </div>
              <button className="resolution-drawer__close" onClick={onClose}>
                <X size={18} />
              </button>
            </div>

            <div className="resolution-drawer__body">
              {failedItems.map((item) => {
                const isResolved = resolvedItems[item.name];
                const isSearching = activeSearch === item.name;
                const results = mockSearchResults[item.name] || [];

                return (
                  <div key={item.name} className={`resolution-item ${isResolved ? 'resolution-item--resolved' : ''}`}>
                    <div className="resolution-item__header">
                      <div className="resolution-item__info">
                        <span className="resolution-item__status">
                          {isResolved ? <Check size={14} /> : <AlertCircle size={14} />}
                        </span>
                        <div>
                          <span className="resolution-item__name">{item.name}</span>
                          <span className="resolution-item__artist">{item.artist}</span>
                        </div>
                      </div>
                      {!isResolved && (
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Search}
                          onClick={() => handleSearch(item.name)}
                        >
                          {isSearching ? 'Close' : 'Search'}
                        </Button>
                      )}
                      {isResolved && (
                        <span className="resolution-item__resolved-label">
                          Resolved: {isResolved.title}
                        </span>
                      )}
                    </div>

                    {/* Search Results */}
                    <AnimatePresence>
                      {isSearching && (
                        <motion.div
                          className="resolution-item__results"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <p className="resolution-item__results-label">
                            {results.length} results found on destination platform
                          </p>
                          {results.map((result) => (
                            <div key={result.id} className="resolution-result">
                              <div className="resolution-result__info">
                                <span className="resolution-result__title">{result.title}</span>
                                <span className="resolution-result__meta">
                                  {result.artist} · {result.album} · {result.year}
                                </span>
                              </div>
                              <Button
                                variant="success"
                                size="sm"
                                icon={Check}
                                onClick={() => handleResolve(item.name, result)}
                              >
                                Select
                              </Button>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="resolution-drawer__footer">
              <span className="resolution-drawer__progress">
                {Object.keys(resolvedItems).length} of {failedItems.length} resolved
              </span>
              <Button variant="primary" onClick={onClose}>
                Done
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

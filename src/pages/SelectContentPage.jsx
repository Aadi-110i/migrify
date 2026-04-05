import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, CheckSquare, Square, ArrowRight, LayoutGrid, List, Image } from 'lucide-react';
import Button from '../components/Button';
import { mockLibrary } from '../data/mockData';
import './SelectContentPage.css';

const typeFilters = ['All', 'Playlist', 'Album'];

export default function SelectContentPage({ onNext }) {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [activeFilter, setActiveFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  const filtered = useMemo(() => {
    return mockLibrary.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = activeFilter === 'All' || item.type.toLowerCase() === activeFilter.toLowerCase();
      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  const toggleItem = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(i => i.id)));
    }
  };

  const allSelected = selectedIds.size === filtered.length && filtered.length > 0;

  return (
    <motion.div
      className="select-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="select-page__header">
        <div>
          <h2 className="select-page__title">Select Content</h2>
          <p className="select-page__desc">Choose the items you want to migrate</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="select-page__toolbar">
        <div className="select-page__search">
          <Search size={16} className="select-page__search-icon" />
          <input
            type="text"
            placeholder="Search your library..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="select-page__search-input"
          />
        </div>

        <div className="select-page__filters">
          {typeFilters.map(f => (
            <button
              key={f}
              className={`select-page__filter-btn ${activeFilter === f ? 'select-page__filter-btn--active' : ''}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="select-page__view-toggle">
          <button
            className={`select-page__view-btn ${viewMode === 'grid' ? 'select-page__view-btn--active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            className={`select-page__view-btn ${viewMode === 'list' ? 'select-page__view-btn--active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Select All */}
      <div className="select-page__select-all">
        <button className="select-page__select-all-btn" onClick={toggleAll}>
          {allSelected ? <CheckSquare size={18} /> : <Square size={18} />}
          <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
        </button>
        <span className="select-page__count">{filtered.length} items</span>
      </div>

      {/* Content Grid */}
      {filtered.length === 0 ? (
        <div className="select-page__empty">
          <Image size={48} />
          <h3>No items found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <motion.div className={`select-page__grid ${viewMode === 'list' ? 'select-page__grid--list' : ''}`} layout>
          <AnimatePresence>
            {filtered.map((item, i) => {
              const isSelected = selectedIds.has(item.id);
              return (
                <motion.div
                  key={item.id}
                  className={`content-card ${isSelected ? 'content-card--selected' : ''} ${viewMode === 'list' ? 'content-card--list' : ''}`}
                  onClick={() => toggleItem(item.id)}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: i * 0.02 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="content-card__thumb-wrapper">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="content-card__thumb"
                      loading="lazy"
                    />
                    <div className={`content-card__checkbox ${isSelected ? 'content-card__checkbox--active' : ''}`}>
                      {isSelected && <Check size={14} />}
                    </div>
                  </div>
                  <div className="content-card__info">
                    <span className="content-card__title">{item.title}</span>
                    <span className="content-card__meta">
                      <span className="content-card__type">{item.type}</span>
                      <span className="content-card__dot">·</span>
                      <span>{item.itemCount} songs</span>
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Sticky Footer */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            className="select-page__footer"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="select-page__footer-text">
              <strong>{selectedIds.size}</strong> items selected
            </span>
            <Button
              variant="primary"
              iconRight={ArrowRight}
              onClick={() => onNext(Array.from(selectedIds))}
            >
              Start Migration
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Check({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M3 7L6 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

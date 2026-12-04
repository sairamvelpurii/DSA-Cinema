import React, { useState } from 'react';
import {
  Film,
  LayoutDashboard,
  ListChecks,
  FolderKanban,
  Clapperboard,
  Cpu,
  ArrowUpDown,
  Dna,
  PlaySquare,
  Terminal,
  Brain,
  RotateCcw,
  Shuffle,
  BarChart3,
  Bookmark,
  StickyNote,
  Settings,
  Database,
  Trophy,
  Menu,
  X,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: 'Core Learning',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'curriculum', label: 'NeetCode 250', icon: ListChecks },
      { id: 'categories', label: 'Category Explorer', icon: FolderKanban },
      { id: 'movies', label: 'Movie Universe (63)', icon: Clapperboard },
    ],
  },
  {
    label: 'Academies',
    items: [
      { id: 'data-structures', label: 'Data Structures (20)', icon: Cpu },
      { id: 'sorting', label: 'Sorting Academy (10)', icon: ArrowUpDown },
      { id: 'patterns', label: 'Pattern DNA (26)', icon: Dna },
      { id: 'visualizer', label: 'Algorithm Visualizer', icon: PlaySquare },
    ],
  },
  {
    label: 'Training Modes',
    items: [
      { id: 'recall', label: 'Recall Mode', icon: Brain },
      { id: 'practice', label: 'Practice Arena', icon: Terminal },
      { id: 'revisions', label: 'Revision Center', icon: RotateCcw },
      { id: 'interview', label: 'Interview Mode', icon: Shuffle },
      { id: 'mastery', label: 'Mastery Challenge', icon: Trophy },
    ],
  },
  {
    label: 'Workspace & CMS',
    items: [
      { id: 'analytics', label: 'Progress Analytics', icon: BarChart3 },
      { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
      { id: 'notes', label: 'Personal Notes', icon: StickyNote },
      { id: 'cms', label: 'Database CMS', icon: Database },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function Navbar({
  activeTab,
  onNavigate,
  dueRevisionCount = 0,
  masteredCount = 0,
  totalCount = 250,
  dbConnected = true,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderSidebarLinks = (closeAfter = false) => (
    <div className="space-y-5 py-4 px-3">
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="space-y-1">
          <div className="px-3 text-[10px] font-mono uppercase tracking-widest text-slate-500">
            {group.label}
          </div>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  if (closeAfter) setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                  active
                    ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-glow-teal'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'revisions' && dueRevisionCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500 text-slate-950">
                    {dueRevisionCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen cinema-spotlight film-grain-overlay flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070A10]/90 backdrop-blur-md h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-amber-400 p-[1.5px]">
              <div className="w-full h-full rounded-[7px] bg-[#070A10] flex items-center justify-center">
                <Film className="w-4 h-4 text-teal-300 group-hover:text-amber-300 transition" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold tracking-tight text-white text-sm sm:text-base">
                  DSA <span className="text-teal-400">CINEMA</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  250 · PYTHON
                </span>
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border ${
              dbConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${dbConnected ? 'bg-emerald-400' : 'bg-rose-400'}`} />
            {dbConnected ? 'MongoDB Connected' : 'API Offline'}
          </span>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <span className="text-slate-400 hidden sm:inline">Mastered:</span>
            <span className="text-amber-300 font-bold">
              {masteredCount}/{totalCount}
            </span>
          </div>
        </div>
      </header>

      {/* Shell Body */}
      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 border-r border-slate-800/80 bg-[#080C15]/85 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
          {renderSidebarLinks(false)}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-64 bg-[#080C15] border-r border-slate-800 h-full overflow-y-auto">
              <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
                <span className="font-display font-bold text-white text-sm">Navigation</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-900 text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebarLinks(true)}
            </div>
            <div
              className="flex-1 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 pb-16">{children}</main>
      </div>
    </div>
  );
}

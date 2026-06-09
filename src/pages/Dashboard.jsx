import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { allDefaults } from '../data/defaults';
import ProgressCard from '../components/ProgressCard';
import { MdApps, MdCode, MdSearch } from 'react-icons/md';

const TABS = [
  { key: 'all', label: 'All', icon: MdApps },
  { key: 'software', label: 'Software', icon: MdApps },
  { key: 'skill', label: 'Skills', icon: MdCode },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [progressMap, setProgressMap] = useState({});
  const [catalog, setCatalog] = useState(allDefaults);

  // Load user progress from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'progress'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const map = {};
      snap.forEach(doc => { map[doc.data().itemId] = doc.data(); });
      setProgressMap(map);
    });
    return unsub;
  }, [user]);

  // Load custom catalog items from Firestore (admin additions)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'catalog'), (snap) => {
      if (snap.empty) {
        setCatalog(allDefaults);
        return;
      }
      const custom = [];
      snap.forEach(doc => custom.push({ ...doc.data(), id: doc.id }));
      // Merge: custom items override defaults, defaults fill the rest
      const defaultIds = new Set(allDefaults.map(d => d.id));
      const customIds = new Set(custom.map(c => c.id));
      const merged = [
        ...allDefaults.filter(d => !customIds.has(d.id)),
        ...custom,
      ].sort((a, b) => {
        const order = allDefaults.findIndex(d => d.id === a.id);
        const orderB = allDefaults.findIndex(d => d.id === b.id);
        if (order === -1 && orderB === -1) return 0;
        if (order === -1) return 1;
        if (orderB === -1) return -1;
        return order - orderB;
      });
      setCatalog(merged);
    });
    return unsub;
  }, []);

  const filtered = catalog.filter(item => {
    const matchTab = tab === 'all' || item.type === tab;
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const software = filtered.filter(i => i.type === 'software');
  const skills = filtered.filter(i => i.type === 'skill');

  const totalItems = catalog.length;
  const startedItems = Object.keys(progressMap).length;
  const completedItems = Object.values(progressMap).filter(p => {
    const item = catalog.find(c => c.id === p.itemId);
    return item && p.completedModules?.length === item.modules.length;
  }).length;
  const totalModules = catalog.reduce((sum, i) => sum + i.modules.length, 0);
  const doneModules = Object.values(progressMap).reduce((sum, p) => sum + (p.completedModules?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Learning Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Track your progress across software and skills</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Total Items', value: totalItems, color: '#818cf8' },
          { label: 'Started', value: startedItems, color: '#f59e0b' },
          { label: 'Completed', value: completedItems, color: '#22c55e' },
          { label: 'Modules Done', value: `${doneModules}/${totalModules}`, color: '#06b6d4' },
        ].map(stat => (
          <div key={stat.label} className="glass rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Tabs */}
        <div className="flex rounded-xl bg-white/5 p-1 gap-1">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                tab === key ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Software section */}
      {(tab === 'all' || tab === 'software') && software.length > 0 && (
        <section className="mb-10">
          {tab === 'all' && (
            <h2 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-indigo-500 rounded-full inline-block" />
              Software
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {software.map(item => (
              <ProgressCard key={item.id} item={item} progress={progressMap[item.id]} />
            ))}
          </div>
        </section>
      )}

      {/* Skills section */}
      {(tab === 'all' || tab === 'skill') && skills.length > 0 && (
        <section className="mb-10">
          {tab === 'all' && (
            <h2 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-cyan-500 rounded-full inline-block" />
              Skills
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {skills.map(item => (
              <ProgressCard key={item.id} item={item} progress={progressMap[item.id]} />
            ))}
          </div>
        </section>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-medium">No results found</p>
          <p className="text-sm mt-1">Try a different search term</p>
        </div>
      )}
    </div>
  );
}

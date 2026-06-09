import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { allDefaults } from '../data/defaults';
import CircularProgress from '../components/CircularProgress';
import ModuleList from '../components/ModuleList';
import { MdArrowBack, MdFlag, MdCalendarToday, MdAccessTime } from 'react-icons/md';

function SetGoalModal({ item, onSave, onSkip }) {
  const [days, setDays] = useState(30);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass rounded-2xl p-6 max-w-sm w-full animate-slide-up">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-4"
          style={{ background: `${item.color}22`, border: `1.5px solid ${item.color}44` }}
        >
          {item.type === 'skill' ? item.icon : item.abbr}
        </div>
        <h2 className="text-lg font-bold text-white mb-1">Start learning {item.name}</h2>
        <p className="text-gray-400 text-sm mb-5">Set a daily goal to stay on track.</p>

        <div className="mb-5">
          <label className="text-xs text-gray-400 mb-2 block font-medium">Target days to complete</label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="1"
              max="365"
              value={days}
              onChange={e => setDays(Number(e.target.value))}
              className="flex-1 accent-indigo-500"
            />
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 min-w-[70px] justify-center">
              <span className="font-bold text-white text-lg">{days}</span>
              <span className="text-gray-500 text-xs">days</span>
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-1.5">
            {item.modules.length} modules → ~{Math.ceil(item.modules.length / days * 10) / 10} modules/day
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onSave(days)}
            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-all"
          >
            Start Learning
          </button>
          <button
            onClick={onSkip}
            className="px-4 py-2.5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 text-sm rounded-xl transition-all"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [progress, setProgress] = useState(null);
  const [showGoal, setShowGoal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Find item in defaults or Firestore
  useEffect(() => {
    const def = allDefaults.find(d => d.id === id);
    if (def) {
      setItem(def);
      setLoading(false);
      return;
    }
    // Try Firestore catalog for custom items
    const unsub = onSnapshot(doc(db, 'catalog', id), (snap) => {
      if (snap.exists()) setItem({ ...snap.data(), id: snap.id });
      setLoading(false);
    });
    return unsub;
  }, [id]);

  // Load progress
  useEffect(() => {
    if (!user || !id) return;
    const progressId = `${user.uid}_${id}`;
    const unsub = onSnapshot(doc(db, 'progress', progressId), (snap) => {
      if (snap.exists()) {
        setProgress(snap.data());
      } else {
        setProgress(null);
        setShowGoal(true);
      }
    });
    return unsub;
  }, [user, id]);

  async function saveGoal(days) {
    const progressId = `${user.uid}_${id}`;
    await setDoc(doc(db, 'progress', progressId), {
      userId: user.uid,
      itemId: id,
      targetDays: days,
      startDate: serverTimestamp(),
      completedModules: [],
      lastUpdated: serverTimestamp(),
    });
    setShowGoal(false);
  }

  async function skipGoal() {
    const progressId = `${user.uid}_${id}`;
    const existing = progress;
    if (!existing) {
      await setDoc(doc(db, 'progress', progressId), {
        userId: user.uid,
        itemId: id,
        targetDays: null,
        startDate: serverTimestamp(),
        completedModules: [],
        lastUpdated: serverTimestamp(),
      });
    }
    setShowGoal(false);
  }

  async function toggleModule(moduleId) {
    if (!progress && !item) return;
    const progressId = `${user.uid}_${id}`;
    const current = progress?.completedModules || [];
    const updated = current.includes(moduleId)
      ? current.filter(m => m !== moduleId)
      : [...current, moduleId];

    await setDoc(doc(db, 'progress', progressId), {
      userId: user.uid,
      itemId: id,
      targetDays: progress?.targetDays || null,
      startDate: progress?.startDate || serverTimestamp(),
      completedModules: updated,
      lastUpdated: serverTimestamp(),
    }, { merge: true });
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!item) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-4xl">😕</p>
      <p className="text-gray-400">Item not found</p>
      <button onClick={() => navigate('/')} className="text-indigo-400 hover:text-indigo-300">
        ← Back to Dashboard
      </button>
    </div>
  );

  const total = item.modules.length;
  const completed = progress?.completedModules?.length || 0;
  const pct = total > 0 ? (completed / total) * 100 : 0;

  const progressColor =
    pct === 0 ? '#4b5563' :
    pct === 100 ? '#22c55e' :
    pct >= 66 ? '#818cf8' :
    pct >= 33 ? '#f59e0b' : '#ef4444';

  const daysSinceStart = progress?.startDate
    ? Math.floor((Date.now() - (progress.startDate?.toDate?.()?.getTime() || Date.now())) / 86400000) + 1
    : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6 text-sm"
      >
        <MdArrowBack size={18} />
        Back to Dashboard
      </button>

      {/* Hero card */}
      <div
        className="rounded-2xl p-6 mb-6 border border-white/5 relative overflow-hidden"
        style={{ background: item.bg }}
      >
        <div
          className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-15 blur-3xl pointer-events-none"
          style={{ background: item.color }}
        />

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 relative">
          {/* Logo */}
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 shadow-xl"
            style={{ background: `${item.color}22`, color: item.color, border: `2px solid ${item.color}44` }}
          >
            {item.type === 'skill' ? (
              <span className="text-3xl">{item.icon}</span>
            ) : (
              <span style={{ fontSize: item.abbr?.length > 2 ? '13px' : '18px' }}>{item.abbr}</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{item.name}</h1>
            <p className="text-gray-400 text-sm mt-1">{item.description}</p>

            {/* Meta row */}
            <div className="flex flex-wrap gap-4 mt-3">
              {progress?.targetDays && (
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <MdFlag size={14} style={{ color: item.color }} />
                  Goal: <span className="font-semibold text-white">{progress.targetDays} days</span>
                </div>
              )}
              {daysSinceStart > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <MdCalendarToday size={14} style={{ color: item.color }} />
                  Day <span className="font-semibold text-white">{daysSinceStart}</span>
                  {progress?.targetDays && <span>/{progress.targetDays}</span>}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <MdAccessTime size={14} style={{ color: item.color }} />
                <span className="font-semibold text-white">{completed}/{total}</span> modules done
              </div>
            </div>
          </div>

          {/* Circular progress */}
          <div className="flex flex-col items-center gap-1">
            <CircularProgress percentage={pct} size={90} stroke={8} color={progressColor} />
            {pct === 100 && (
              <span className="text-xs text-green-400 font-semibold mt-1">Completed! 🎉</span>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-5 h-2 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${progressColor}99, ${progressColor})` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-gray-600">0%</span>
          <span className="text-xs text-gray-400">{Math.round(pct)}% complete</span>
          <span className="text-xs text-gray-600">100%</span>
        </div>
      </div>

      {/* Set goal button if no target */}
      {progress && !progress.targetDays && (
        <button
          onClick={() => setShowGoal(true)}
          className="w-full py-3 mb-4 rounded-xl border border-dashed border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 text-sm font-medium transition-all flex items-center justify-center gap-2"
        >
          <MdFlag size={16} />
          Set a learning goal (optional)
        </button>
      )}

      {/* Modules */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-1 h-5 rounded-full inline-block" style={{ background: item.color }} />
          Modules
          <span className="text-sm font-normal text-gray-500 ml-1">{total} total</span>
        </h2>

        {progress ? (
          <ModuleList
            modules={item.modules}
            completedModules={progress.completedModules || []}
            onToggle={toggleModule}
            itemColor={item.color}
          />
        ) : (
          <div className="text-center py-10 text-gray-500">
            <p className="text-sm">Loading modules...</p>
          </div>
        )}
      </div>

      {/* Goal modal */}
      {showGoal && item && (
        <SetGoalModal item={item} onSave={saveGoal} onSkip={skipGoal} />
      )}
    </div>
  );
}

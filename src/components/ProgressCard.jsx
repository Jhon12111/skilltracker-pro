import { Link } from 'react-router-dom';
import CircularProgress from './CircularProgress';

export default function ProgressCard({ item, progress }) {
  const total = item.modules.length;
  const completed = progress?.completedModules?.length || 0;
  const pct = total > 0 ? (completed / total) * 100 : 0;

  const progressColor =
    pct === 0 ? '#4b5563' :
    pct === 100 ? '#22c55e' :
    pct >= 66 ? '#818cf8' :
    pct >= 33 ? '#f59e0b' : '#ef4444';

  const statusLabel =
    pct === 0 ? 'Not Started' :
    pct === 100 ? 'Completed!' :
    'In Progress';

  const statusClass =
    pct === 0 ? 'bg-gray-700/50 text-gray-400' :
    pct === 100 ? 'bg-green-500/20 text-green-400' :
    'bg-indigo-500/20 text-indigo-400';

  return (
    <Link to={`/item/${item.id}`} className="block card-hover">
      <div
        className="rounded-2xl p-5 h-full flex flex-col gap-4 border border-white/5 relative overflow-hidden"
        style={{ background: item.bg }}
      >
        {/* Glow */}
        <div
          className="absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-20 blur-2xl pointer-events-none"
          style={{ background: item.color }}
        />

        {/* Header row */}
        <div className="flex items-start justify-between">
          {/* Logo / icon */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-base shrink-0 shadow-lg"
            style={{ background: `${item.color}22`, color: item.color, border: `1.5px solid ${item.color}44` }}
          >
            {item.type === 'skill' ? (
              <span className="text-2xl">{item.icon}</span>
            ) : (
              <span style={{ fontSize: item.abbr.length > 2 ? '11px' : '14px' }}>{item.abbr}</span>
            )}
          </div>

          {/* Status badge */}
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusClass}`}>
            {statusLabel}
          </span>
        </div>

        {/* Name & description */}
        <div className="flex-1">
          <h3 className="font-bold text-white text-base leading-tight">{item.name}</h3>
          <p className="text-gray-400 text-xs mt-1 leading-relaxed line-clamp-2">{item.description}</p>
        </div>

        {/* Progress row */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">
              {completed}/{total} modules
            </p>
            {progress?.targetDays && (
              <p className="text-xs text-gray-600 mt-0.5">
                Goal: {progress.targetDays} days
              </p>
            )}
          </div>
          <CircularProgress percentage={pct} size={60} stroke={6} color={progressColor} />
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: progressColor }}
          />
        </div>
      </div>
    </Link>
  );
}

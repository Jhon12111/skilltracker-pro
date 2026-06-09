import { MdCheckCircle, MdRadioButtonUnchecked } from 'react-icons/md';

export default function ModuleList({ modules, completedModules, onToggle, itemColor }) {
  return (
    <div className="flex flex-col gap-2">
      {modules.map((mod, idx) => {
        const done = completedModules.includes(mod.id);
        return (
          <button
            key={mod.id}
            onClick={() => onToggle(mod.id)}
            className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 group ${
              done
                ? 'border-white/10 bg-white/5'
                : 'border-white/5 bg-white/[0.02] hover:bg-white/5 hover:border-white/10'
            }`}
          >
            {/* Check icon */}
            <div className="shrink-0 mt-0.5">
              {done ? (
                <MdCheckCircle size={22} style={{ color: itemColor }} />
              ) : (
                <MdRadioButtonUnchecked size={22} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-mono font-bold px-1.5 py-0.5 rounded"
                  style={done ? { background: `${itemColor}22`, color: itemColor } : { background: '#1f2937', color: '#6b7280' }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className={`text-sm font-semibold transition-colors ${done ? 'text-white line-through decoration-gray-500' : 'text-gray-200'}`}>
                  {mod.title}
                </p>
              </div>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{mod.desc}</p>
            </div>

            {/* Complete label */}
            {done && (
              <span className="shrink-0 text-xs text-green-400 font-medium self-center hidden sm:block">Done</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

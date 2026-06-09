import { useState, useEffect } from 'react';
import {
  collection, doc, setDoc, deleteDoc, onSnapshot, serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { allDefaults } from '../data/defaults';
import { MdAdd, MdEdit, MdDelete, MdExpandMore, MdExpandLess, MdSave, MdClose, MdSync } from 'react-icons/md';

const COLORS = ['#818cf8','#22c55e','#f59e0b','#ef4444','#06b6d4','#ec4899','#8b5cf6','#f97316','#eab308','#10b981'];

function ModuleEditor({ modules, onChange }) {
  function update(idx, field, val) {
    const updated = modules.map((m, i) => i === idx ? { ...m, [field]: val } : m);
    onChange(updated);
  }
  function add() {
    const id = `mod-${Date.now()}`;
    onChange([...modules, { id, title: '', desc: '' }]);
  }
  function remove(idx) {
    onChange(modules.filter((_, i) => i !== idx));
  }
  return (
    <div className="space-y-2">
      {modules.map((mod, idx) => (
        <div key={mod.id || idx} className="flex gap-2 items-start">
          <span className="text-xs text-gray-600 font-mono pt-2.5 w-5 shrink-0">{idx + 1}</span>
          <div className="flex-1 flex flex-col gap-1.5">
            <input
              value={mod.title}
              onChange={e => update(idx, 'title', e.target.value)}
              placeholder="Module title"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50"
            />
            <input
              value={mod.desc}
              onChange={e => update(idx, 'desc', e.target.value)}
              placeholder="Short description"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-gray-300 text-xs placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50"
            />
          </div>
          <button onClick={() => remove(idx)} className="p-2 text-gray-600 hover:text-red-400 transition-colors mt-0.5">
            <MdDelete size={16} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="w-full py-2 border border-dashed border-white/10 rounded-lg text-gray-500 hover:text-white hover:border-white/20 text-xs transition-all flex items-center justify-center gap-1"
      >
        <MdAdd size={14} /> Add Module
      </button>
    </div>
  );
}

function ItemForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || {
    type: 'software', name: '', abbr: '', icon: '🎯', color: '#818cf8',
    bg: 'linear-gradient(135deg, #0a001a, #120030)',
    description: '', modules: [],
  });

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <div className="glass rounded-2xl p-5 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {/* Type */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Type</label>
          <select
            value={form.type}
            onChange={e => set('type', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
          >
            <option value="software">Software</option>
            <option value="skill">Skill</option>
          </select>
        </div>

        {/* Color */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Accent Color</label>
          <div className="flex gap-1.5 flex-wrap">
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => set('color', c)}
                className="w-6 h-6 rounded-full ring-2 ring-offset-1 ring-offset-transparent transition-all"
                style={{ background: c, ringColor: form.color === c ? c : 'transparent', outline: form.color === c ? `2px solid ${c}` : 'none' }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Name</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Item name"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">
            {form.type === 'software' ? 'Abbreviation (e.g. Ae)' : 'Emoji Icon'}
          </label>
          <input
            value={form.type === 'software' ? form.abbr : form.icon}
            onChange={e => set(form.type === 'software' ? 'abbr' : 'icon', e.target.value)}
            placeholder={form.type === 'software' ? 'Ae' : '🎯'}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-400 mb-1.5 block">Description</label>
        <input value={form.description} onChange={e => set('description', e.target.value)} placeholder="Short description"
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50" />
      </div>

      <div>
        <label className="text-xs text-gray-400 mb-2 block">Modules ({form.modules.length})</label>
        <ModuleEditor modules={form.modules} onChange={mods => set('modules', mods)} />
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onSave(form)}
          disabled={!form.name.trim()}
          className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
        >
          <MdSave size={16} /> Save Item
        </button>
        <button onClick={onCancel}
          className="px-4 py-2.5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl text-sm transition-all flex items-center gap-1">
          <MdClose size={16} /> Cancel
        </button>
      </div>
    </div>
  );
}

export default function Admin() {
  const [catalog, setCatalog] = useState([]);
  const [editing, setEditing] = useState(null); // item id or 'new'
  const [expanded, setExpanded] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'catalog'), snap => {
      const items = [];
      snap.forEach(d => items.push({ ...d.data(), id: d.id }));
      setCatalog(items);
    });
    return unsub;
  }, []);

  async function seedDefaults() {
    setSeeding(true);
    for (const item of allDefaults) {
      await setDoc(doc(db, 'catalog', item.id), {
        ...item,
        seededAt: serverTimestamp(),
      });
    }
    setSeeding(false);
    setSeedDone(true);
    setTimeout(() => setSeedDone(false), 3000);
  }

  async function saveItem(form) {
    const id = editing === 'new' ? (form.name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now()) : editing;
    await setDoc(doc(db, 'catalog', id), { ...form, id, updatedAt: serverTimestamp() });
    setEditing(null);
  }

  async function deleteItem(id) {
    if (!confirm(`Delete "${id}"? This won't delete user progress.`)) return;
    await deleteDoc(doc(db, 'catalog', id));
  }

  const allItems = [
    ...allDefaults.filter(d => !catalog.find(c => c.id === d.id)).map(d => ({ ...d, source: 'default' })),
    ...catalog.map(c => ({ ...c, source: 'custom' })),
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage catalog items and modules</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={seedDefaults}
            disabled={seeding}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-400 text-sm font-medium rounded-xl transition-all disabled:opacity-50"
          >
            <MdSync size={16} className={seeding ? 'animate-spin' : ''} />
            {seedDone ? 'Seeded!' : seeding ? 'Seeding...' : 'Seed Defaults'}
          </button>
          <button
            onClick={() => setEditing('new')}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-all"
          >
            <MdAdd size={16} /> Add Item
          </button>
        </div>
      </div>

      {/* New item form */}
      {editing === 'new' && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-300 mb-3">New Item</h2>
          <ItemForm onSave={saveItem} onCancel={() => setEditing(null)} />
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="glass rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-indigo-400">{allItems.filter(i => i.type === 'software').length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Software</p>
        </div>
        <div className="glass rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-cyan-400">{allItems.filter(i => i.type === 'skill').length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Skills</p>
        </div>
        <div className="glass rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-amber-400">{allItems.reduce((s, i) => s + (i.modules?.length || 0), 0)}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Modules</p>
        </div>
      </div>

      {/* Items list */}
      <div className="space-y-2">
        {['software', 'skill'].map(type => (
          <div key={type}>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-4">
              {type === 'software' ? 'Software' : 'Skills'}
            </h2>
            {allItems.filter(i => i.type === type).map(item => (
              <div key={item.id} className="glass rounded-xl overflow-hidden mb-2">
                {/* Item row */}
                <div className="flex items-center gap-3 p-4">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs shrink-0"
                    style={{ background: `${item.color}22`, color: item.color }}
                  >
                    {item.type === 'skill' ? item.icon : item.abbr}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.modules?.length || 0} modules
                      {item.source === 'default' && <span className="ml-2 text-gray-700">• default</span>}
                      {item.source === 'custom' && <span className="ml-2 text-indigo-600">• customized</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                      className="p-1.5 text-gray-500 hover:text-white rounded-lg hover:bg-white/10 transition-all"
                    >
                      {expanded === item.id ? <MdExpandLess size={18} /> : <MdExpandMore size={18} />}
                    </button>
                    {item.source === 'custom' && (
                      <>
                        <button
                          onClick={() => setEditing(item.id)}
                          className="p-1.5 text-gray-500 hover:text-indigo-400 rounded-lg hover:bg-white/10 transition-all"
                        >
                          <MdEdit size={16} />
                        </button>
                        <button
                          onClick={() => deleteItem(item.id)}
                          className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg hover:bg-white/10 transition-all"
                        >
                          <MdDelete size={16} />
                        </button>
                      </>
                    )}
                    {item.source === 'default' && (
                      <button
                        onClick={() => { setDoc(doc(db, 'catalog', item.id), { ...item, id: item.id }); setEditing(item.id); }}
                        className="p-1.5 text-gray-600 hover:text-indigo-400 rounded-lg hover:bg-white/10 transition-all"
                        title="Edit this default item"
                      >
                        <MdEdit size={16} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Edit form */}
                {editing === item.id && (
                  <div className="border-t border-white/5 p-4">
                    <ItemForm
                      initial={item}
                      onSave={saveItem}
                      onCancel={() => setEditing(null)}
                    />
                  </div>
                )}

                {/* Expanded module list */}
                {expanded === item.id && editing !== item.id && (
                  <div className="border-t border-white/5 px-4 py-3">
                    <p className="text-xs text-gray-500 mb-2">Modules:</p>
                    <div className="space-y-1">
                      {(item.modules || []).map((m, i) => (
                        <div key={m.id} className="flex gap-2 text-xs">
                          <span className="text-gray-700 w-5 shrink-0">{i + 1}.</span>
                          <span className="text-gray-300">{m.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

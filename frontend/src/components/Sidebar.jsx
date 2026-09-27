import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function NavLinks({ items, onNavigate }) {
  return (
    <nav className="flex-1 space-y-1">
      {items.map(i => (
        <NavLink
          key={i.to}
          to={i.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `block px-3 py-2 rounded-lg ${isActive ? 'bg-brand-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-200'}`
          }
        >
          {i.label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Sidebar({ items }) {
  const { logout, dark, setDark } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar (fixed, out of normal flow so it never breaks the page layout) */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 flex items-center justify-between bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4">
        <div className="text-xl font-bold text-brand-600 truncate">🏠 Hostel</div>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="w-10 h-10 shrink-0 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-white text-2xl leading-none"
        >
          ☰
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[80%] h-full bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-4 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="text-2xl font-bold text-brand-600">🏠 Hostel</div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="w-9 h-9 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-white text-xl leading-none"
              >
                ✕
              </button>
            </div>
            <NavLinks items={items} onNavigate={() => setOpen(false)} />
            <button onClick={() => setDark(!dark)} className="btn-ghost mb-2 mt-4">{dark ? '☀ Light' : '🌙 Dark'}</button>
            <button onClick={() => { setOpen(false); logout(); }} className="btn-primary">Logout</button>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="w-64 hidden md:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 min-h-screen p-4 shrink-0">
        <div className="text-2xl font-bold mb-6 text-brand-600">🏠 Hostel</div>
        <NavLinks items={items} />
        <button onClick={() => setDark(!dark)} className="btn-ghost mb-2">{dark ? '☀ Light' : '🌙 Dark'}</button>
        <button onClick={logout} className="btn-primary">Logout</button>
      </aside>
    </>
  );
}

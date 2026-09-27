import { Link } from 'react-router-dom';
export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white dark:from-slate-900 dark:to-slate-800">
      <header className="flex flex-wrap items-center justify-between gap-3 p-6 max-w-6xl mx-auto">
        <div className="text-2xl font-bold text-brand-600">🏠 HostelMate</div>
        <div className="flex flex-wrap gap-2">
          <Link to="/login" className="btn-ghost">Student Login</Link>
          <Link to="/admin/login" className="btn-primary">Admin Login</Link>
        </div>
      </header>
      <section className="max-w-5xl mx-auto px-6 py-20 text-center fade-in">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold dark:text-white">Hostel Room Allocation, Simplified.</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-6 text-lg">Apply, get allocated, manage rooms — all in one beautiful dashboard.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/signup" className="btn-primary">Get Started</Link>
          <Link to="/login" className="btn-ghost">I have an account</Link>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-4 pb-20">
        {[['Easy Application','Apply for hostel in seconds.'],['Smart Allocation','Admin assigns the best fit room.'],['Live Notices','Stay updated with announcements.']].map(([t,d])=>(
          <div key={t} className="card"><h3 className="font-bold text-lg dark:text-white">{t}</h3><p className="text-slate-500 dark:text-slate-400 mt-2">{d}</p></div>
        ))}
      </section>
    </div>
  );
}

export default function StatCard({ title, value, color = 'bg-brand-600' }) {
  return (
    <div className="card fade-in flex items-center gap-4 min-w-0">
      <div className={`w-12 h-12 rounded-xl ${color} text-white grid place-items-center text-xl font-bold shrink-0`}>
        {title === 'Hostel' ? '🏢' : value}
      </div>

      <div className="min-w-0">
        <div className="text-slate-500 dark:text-slate-400 text-sm">{title}</div>
        <div className="font-bold text-lg dark:text-white break-words leading-tight">
          {value}
        </div>
      </div>
    </div>
  );
}
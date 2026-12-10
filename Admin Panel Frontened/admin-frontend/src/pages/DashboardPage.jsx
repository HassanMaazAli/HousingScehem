import { useState } from 'react';
import Loader from '../components/common/Loader';

export default function DashboardPage({ users, stats, loading, error, onNavigateUsers }) {
  const [selectedCard, setSelectedCard] = useState('total');

  if (loading) return <Loader text="Loading dashboard metrics..." />;

  const cards = [
    {
      id: 'total',
      label: 'Total Registered Users',
      value: stats?.total ?? users.length,
      color: 'text-blue-600',
      badgeBg: 'bg-blue-50 text-blue-600',
      ring: 'border-blue-500 ring-2 ring-blue-500/20 from-white to-blue-50/60',
      subtitle: 'All Supabase auth accounts',
    },
    {
      id: 'verified',
      label: 'Verified Accounts',
      value: stats?.verified ?? 0,
      color: 'text-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-600',
      ring: 'border-emerald-500 ring-2 ring-emerald-500/20 from-white to-emerald-50/60',
      subtitle: 'Confirmed email addresses',
    },
    {
      id: 'pending',
      label: 'Pending Email Invites',
      value: stats?.pending ?? 0,
      color: 'text-amber-600',
      badgeBg: 'bg-amber-50 text-amber-600',
      ring: 'border-amber-500 ring-2 ring-amber-500/20 from-white to-amber-50/60',
      subtitle: 'Awaiting user verification',
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm shadow-xs">
          {error}
        </div>
      )}

      {/* Interactive Elevated Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((stat) => {
          const isSelected = selectedCard === stat.id;
          return (
            <div
              key={stat.id}
              onClick={() => setSelectedCard(stat.id)}
              className={`rounded-2xl p-6 border cursor-pointer select-none transition-all duration-200 ease-out
                hover:-translate-y-1 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                ${
                  isSelected
                    ? `-translate-y-1.5 shadow-xl bg-gradient-to-b ${stat.ring}`
                    : 'bg-white border-slate-200/80 shadow-sm hover:border-slate-300'
                }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${stat.badgeBg}`}>
                  Live
                </span>
              </div>
              <p className={`text-3xl font-extrabold tracking-tight mt-3 ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-xs text-slate-400 mt-2">{stat.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Users Preview */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recently Added Users</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest 5 registrations in your housing portal
            </p>
          </div>
          <button
            onClick={onNavigateUsers}
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 px-3.5 py-1.5 rounded-xl font-semibold transition-all duration-150 active:scale-95"
          >
            <span>Manage All Users</span>
            <span>→</span>
          </button>
        </div>

        {users.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">No users registered yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {users.slice(0, 5).map((u) => {
              const initials = (u.fullName || u.email || 'U').slice(0, 2).toUpperCase();
              return (
                <li
                  key={u.id}
                  className="py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between text-sm hover:bg-slate-50/90 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                      {initials}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{u.fullName || 'Unnamed User'}</p>
                      <p className="text-slate-500 text-xs">{u.email}</p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                      u.emailConfirmed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                        : 'bg-amber-50 text-amber-700 border-amber-200/80'
                    }`}
                  >
                    {u.emailConfirmed ? 'Verified' : 'Pending'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
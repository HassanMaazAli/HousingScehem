import Loader from '../components/common/Loader';

export default function DashboardPage({ users, stats, loading, error, onNavigateUsers }) {
  if (loading) return <Loader text="Loading dashboard metrics..." />;

  const cards = [
    { label: 'Total Registered Users', value: stats?.total ?? users.length, color: 'text-blue-600' },
    { label: 'Verified Accounts', value: stats?.verified ?? 0, color: 'text-emerald-600' },
    { label: 'Pending Email Invites', value: stats?.pending ?? 0, color: 'text-amber-600' },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
            <p className={`text-3xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Users Preview */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">Recently Added Users</h2>
          <button
            onClick={onNavigateUsers}
            className="text-sm text-blue-600 hover:underline font-medium"
          >
            Manage All Users →
          </button>
        </div>

        {users.length === 0 ? (
          <p className="text-sm text-gray-500">No users registered yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {users.slice(0, 5).map((u) => (
              <li key={u.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{u.fullName || 'Unnamed User'}</p>
                  <p className="text-gray-500 text-xs">{u.email}</p>
                </div>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full ${
                    u.emailConfirmed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {u.emailConfirmed ? 'Verified' : 'Pending'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
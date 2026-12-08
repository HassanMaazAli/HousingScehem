import { useState } from 'react';
import { useUsers } from './hooks/useUsers';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import Toast from './components/common/Toast';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const {
    users,
    page,
    perPage,
    total,
    totalPages,
    stats,
    loading,
    error,
    setSearch,
    refreshUsers,
    nextPage,
    prevPage,
    addUser,
    deleteUser,
  } = useUsers();

  const notify = (message, type = 'success') => setToast({ message, type });

  const handleNavigate = (targetPage) => {
    if (targetPage === 'dashboard') {
      setSearch('');
    }
    setActivePage(targetPage);
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar activePage={activePage} onNavigate={handleNavigate} />

      <div className="flex-1 flex flex-col">
        <Header
          title={activePage === 'dashboard' ? 'Admin Dashboard' : 'User Management'}
          onRefresh={refreshUsers}
        />

        <main className="flex-1">
          {activePage === 'dashboard' ? (
            <DashboardPage
              users={users}
              stats={stats}
              loading={loading}
              error={error}
              onNavigateUsers={() => handleNavigate('users')}
            />
          ) : (
            <UsersPage
              users={users}
              page={page}
              perPage={perPage}
              total={total}
              totalPages={totalPages}
              loading={loading}
              error={error}
              onSearchChange={setSearch}
              onNextPage={nextPage}
              onPrevPage={prevPage}
              onAddUser={addUser}
              onDeleteUser={deleteUser}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

import { useState } from 'react';
import { useUsers } from './hooks/useUsers';
import { useProperties } from './hooks/useProperties';
import { useInquiries } from './hooks/useInquiries';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import PropertiesPage from './pages/PropertiesPage';
import InquiriesPage from './pages/InquiriesPage';
import Toast from './components/common/Toast';
import OfflinePopup from './components/OfflinePopup';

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

  const {
    properties,
    page: propPage,
    perPage: propPerPage,
    total: propTotal,
    totalPages: propTotalPages,
    stats: propStats,
    loading: propLoading,
    error: propError,
    purpose: propPurpose,
    status: propStatus,
    setSearch: setPropSearch,
    setPurpose: setPropPurpose,
    setStatus: setPropStatus,
    refreshProperties,
    nextPage: nextPropPage,
    prevPage: prevPropPage,
    deleteProperty,
  } = useProperties();

  const {
    inquiries,
    page: inqPage,
    perPage: inqPerPage,
    total: inqTotal,
    totalPages: inqTotalPages,
    stats: inqStats,
    loading: inqLoading,
    error: inqError,
    status: inqStatus,
    setSearch: setInqSearch,
    setStatus: setInqStatus,
    refreshInquiries,
    nextPage: nextInqPage,
    prevPage: prevInqPage,
    updateInquiryStatus,
    deleteInquiry,
  } = useInquiries();

  const notify = (message, type = 'success') =>
    setToast({ message, type });

  const handleNavigate = (targetPage) => {
    if (targetPage === 'dashboard') {
      setSearch('');
    }
    setActivePage(targetPage);
  };

  const pageTitles = {
    dashboard: 'Admin Dashboard',
    users: 'User Management',
    properties: 'Property Management',
    inquiries: 'Inquiries & Leads',
  };

  const handleRefresh = () => {
    if (activePage === 'properties') {
      refreshProperties();
    } else if (activePage === 'inquiries') {
      refreshInquiries();
    } else {
      refreshUsers();
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <OfflinePopup />

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      <div className="flex-1 flex flex-col">
        <Header
          title={pageTitles[activePage]}
          onRefresh={handleRefresh}
        />

        <main className="flex-1">
          {activePage === 'dashboard' && (
            <DashboardPage
              users={users}
              stats={stats}
              loading={loading}
              error={error}
              onNavigateUsers={() => handleNavigate('users')}
            />
          )}

          {activePage === 'users' && (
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

          {activePage === 'properties' && (
            <PropertiesPage
              properties={properties}
              page={propPage}
              perPage={propPerPage}
              total={propTotal}
              totalPages={propTotalPages}
              stats={propStats}
              loading={propLoading}
              error={propError}
              purpose={propPurpose}
              status={propStatus}
              onSearchChange={setPropSearch}
              onPurposeChange={setPropPurpose}
              onStatusChange={setPropStatus}
              onNextPage={nextPropPage}
              onPrevPage={prevPropPage}
              onDeleteProperty={deleteProperty}
              onNotify={notify}
            />
          )}

          {activePage === 'inquiries' && (
            <InquiriesPage
              inquiries={inquiries}
              page={inqPage}
              perPage={inqPerPage}
              total={inqTotal}
              totalPages={inqTotalPages}
              stats={inqStats}
              loading={inqLoading}
              error={inqError}
              status={inqStatus}
              onSearchChange={setInqSearch}
              onStatusFilterChange={setInqStatus}
              onNextPage={nextInqPage}
              onPrevPage={prevInqPage}
              onUpdateStatus={updateInquiryStatus}
              onDeleteInquiry={deleteInquiry}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() =>
          setToast({ message: '', type: 'success' })
        }
      />
    </div>
  );
}

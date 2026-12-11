import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import OfflinePopup from './components/OfflinePopup';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import UserLayout from './modules/user/layouts/UserLayout';

// Lazy-loaded pages so only the active route bundle downloads
const BuyerHome = lazy(() => import('./modules/user/pages/BuyerHome'));
const SearchProperties = lazy(() => import('./modules/user/pages/SearchProperties'));
const SavedProperties = lazy(() => import('./modules/user/pages/SavedProperties'));
const PropertyDetails = lazy(() => import('./modules/user/pages/PropertyDetails'));
const MyInquiries = lazy(() => import('./modules/user/pages/MyInquiries'));
const CreateProperty = lazy(() => import('./modules/user/pages/CreateProperty'));
const MyListings = lazy(() => import('./modules/user/pages/MyListings'));
const Profile = lazy(() => import('./modules/user/pages/Profile'));

function PageLoader() {
  return (
    <div className="feed-empty-state" style={{ marginTop: '32px' }}>
      Loading page...
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-transition">
      <OfflinePopup />
      <Suspense fallback={<PageLoader />}>
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            {/* Buyer / Renter Routes */}
            <Route index element={<BuyerHome />} />
            <Route path="search" element={<SearchProperties />} />
            <Route path="nearby" element={<BuyerHome />} />
            <Route path="saved" element={<SavedProperties />} />
            <Route path="inquiries" element={<MyInquiries />} />
            <Route path="properties/:id" element={<PropertyDetails />} />
            <Route path="profile" element={<Profile />} />

            {/* Seller / Landlord Routes */}
            <Route path="seller" element={<MyListings />} />
            <Route path="seller/create" element={<CreateProperty />} />
            <Route path="seller/listings" element={<MyListings />} />
            <Route path="seller/inquiries" element={<MyInquiries />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}
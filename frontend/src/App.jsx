import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';

import UserLayout from './modules/user/layouts/UserLayout';
import BuyerHome from './modules/user/pages/BuyerHome';
import SearchProperties from './modules/user/pages/SearchProperties';
import SavedProperties from './modules/user/pages/SavedProperties';
import PropertyDetails from './modules/user/pages/PropertyDetails';
import MyInquiries from './modules/user/pages/MyInquiries';
import CreateProperty from './modules/user/pages/CreateProperty';
import MyListings from './modules/user/pages/MyListings';
import ExplorePlots from './modules/user/pages/ExplorePlots';
import Profile from './modules/user/pages/Profile';

export default function App() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-transition">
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
          <Route path="plots" element={<ExplorePlots />} />
          <Route path="profile" element={<Profile />} />

          {/* Seller / Landlord Routes */}
          <Route path="seller" element={<MyListings />} />
          <Route path="seller/create" element={<CreateProperty />} />
          <Route path="seller/listings" element={<MyListings />} />
          <Route path="seller/inquiries" element={<MyInquiries />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}
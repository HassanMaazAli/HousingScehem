
import { Routes, Route } from 'react-router-dom';

import Dashboard from '../pages/Dashboard';
import ExplorePlots from '../pages/ExplorePlots';

export default function UserRoutes() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="plots" element={<ExplorePlots />} />
    </Routes>
  );
}


import { Routes, Route } from 'react-router-dom';

import Dashboard from '../pages/Dashboard';


export default function UserRoutes() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
     
    </Routes>
  );
}

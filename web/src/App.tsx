import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './layouts/AppLayout';
import { GymForm } from './gyms/GymForm';
import { AdminGymScreen } from './screens/AdminGymScreen';
import { AdminGymsScreen } from './screens/AdminGymsScreen';
import { GymScreen } from './screens/GymScreen';
import { GymsScreen } from './screens/GymsScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MeScreen } from './screens/MeScreen';
import { VisitNewScreen } from './screens/VisitNewScreen';
import { VisitScreen } from './screens/VisitScreen';
import { VisitsScreen } from './screens/VisitsScreen';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/gyms" element={<GymsScreen />} />
        <Route path="/gyms/:id" element={<GymScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route element={<RequireAuth />}>
          <Route path="/visits" element={<VisitsScreen />} />
          <Route path="/visits/new" element={<VisitNewScreen />} />
          <Route path="/visits/:id" element={<VisitScreen />} />
          <Route path="/me" element={<MeScreen />} />
        </Route>
        <Route element={<RequireAuth admin />}>
          <Route path="/admin/gyms" element={<AdminGymsScreen />} />
          <Route path="/admin/gyms/new" element={<GymForm />} />
          <Route path="/admin/gyms/:id" element={<AdminGymScreen />} />
        </Route>
        <Route path="*" element={<Navigate to="/gyms" replace />} />
      </Route>
    </Routes>
  );
}

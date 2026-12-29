import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './layouts/AppLayout';
import { LoginScreen } from './screens/LoginScreen';
import { MeScreen } from './screens/MeScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/gyms" element={<PlaceholderScreen title="암장 찾기" />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route element={<RequireAuth />}>
          <Route path="/visits" element={<PlaceholderScreen title="내 기록" />} />
          <Route path="/visits/new" element={<PlaceholderScreen title="기록 추가" />} />
          <Route path="/me" element={<MeScreen />} />
        </Route>
        <Route element={<RequireAuth admin />}>
          <Route path="/admin/gyms" element={<PlaceholderScreen title="암장 관리" />} />
        </Route>
        <Route path="*" element={<Navigate to="/gyms" replace />} />
      </Route>
    </Routes>
  );
}

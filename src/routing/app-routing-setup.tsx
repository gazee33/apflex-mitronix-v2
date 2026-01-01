import { AuthRouting } from '@/auth/auth-routing';
import { Layout7Page } from '@/pages/layout-7/page';
import { Navigate, Route, Routes } from 'react-router';
import { Layout7 } from '@/components/layouts/layout-7';

export function AppRoutingSetup() {
  return (
    <Routes>
      <Route element={<Layout7 />}>
        <Route path="/layout-7" element={<Layout7Page />} />
      </Route>
      <Route path="*" element={<Navigate to="/layout-7" replace />} />
      <Route path="auth/*" element={<AuthRouting />} />
    </Routes>
  );
}

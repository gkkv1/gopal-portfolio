import { MotionConfig } from 'framer-motion';
import { Route, Routes } from 'react-router-dom';
import Home from '@/features/public/Home';
import AdminApp, { AdminLoginPage } from '@/features/admin/Admin';

export default function App() {
  return (
    // "user" honours prefers-reduced-motion for every framer-motion animation.
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </MotionConfig>
  );
}

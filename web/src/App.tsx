import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { registerPush } from './lib/push';
import { notificationsAPI } from './services/api';
import PhoneScreen from './screens/auth/PhoneScreen';
import OTPScreen from './screens/auth/OTPScreen';
import SetNameScreen from './screens/auth/SetNameScreen';
import DashboardScreen from './screens/dashboard/DashboardScreen';
import GroupsScreen from './screens/groups/GroupsScreen';
import GroupDetailScreen from './screens/groups/GroupDetailScreen';
import CreateGroupScreen from './screens/groups/CreateGroupScreen';
import JoinGroupScreen from './screens/groups/JoinGroupScreen';
import RecordPaymentScreen from './screens/payments/RecordPaymentScreen';
import NotificationsScreen from './screens/notifications/NotificationsScreen';
import ProfileScreen from './screens/profile/ProfileScreen';
import SecurityScreen from './screens/profile/SecurityScreen';
import HelpScreen from './screens/profile/HelpScreen';
import BottomNav from './components/BottomNav';
import FloatingAddButton from './components/FloatingAddButton';

function AppRoutes() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!user) return;
    registerPush().then(sub => {
      if (sub) notificationsAPI.subscribe(sub).catch(() => {});
    });
  }, [user?.id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--green)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<PhoneScreen />} />
        <Route path="/otp" element={<OTPScreen />} />
        <Route path="/set-name" element={<SetNameScreen />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardScreen />} />
      <Route path="/groups" element={<GroupsScreen />} />
      <Route path="/groups/:id" element={<GroupDetailScreen />} />
      <Route path="/create-group" element={<CreateGroupScreen />} />
      <Route path="/join-group" element={<JoinGroupScreen />} />
      <Route path="/record-payment" element={<RecordPaymentScreen />} />
      <Route path="/notifications" element={<NotificationsScreen />} />
      <Route path="/profile" element={<ProfileScreen />} />
      <Route path="/profile/security" element={<SecurityScreen />} />
      <Route path="/profile/help" element={<HelpScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <FloatingAddButton />
      </AuthProvider>
    </BrowserRouter>
  );
}

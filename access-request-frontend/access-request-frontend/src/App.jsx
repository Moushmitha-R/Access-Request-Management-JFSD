import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from './auth/RequireAuth.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import Home from './pages/Home.jsx';
import RequesterDashboard from './pages/RequesterDashboard.jsx';
import NewRequestPage from './pages/NewRequestPage.jsx';
import ApproverDashboard from './pages/ApproverDashboard.jsx';
import { ROLES } from './config/requestFields.js';

export default function App() {
  return (
    <Routes>
      <Route path='/login' element={<LoginPage />} />
      <Route path='/register' element={<RegisterPage />} />

      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path='/' element={<Home />} />

        <Route path='/requester' element={<RequireAuth roles={[ROLES.REQUESTER]}><RequesterDashboard /></RequireAuth>} />
        <Route path='/requests/new' element={<RequireAuth roles={[ROLES.REQUESTER]}><NewRequestPage /></RequireAuth>} />

        <Route path='/approver' element={<RequireAuth roles={[ROLES.APPROVER]}><ApproverDashboard /></RequireAuth>} />
      </Route>

      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  );
}
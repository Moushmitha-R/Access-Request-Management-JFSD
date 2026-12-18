import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES } from '../config/requestFields.js';

export default function Home() {
  const { user } = useAuth();
  return <Navigate to={user.role === ROLES.APPROVER ? '/approver' : '/requester'} replace />;
}
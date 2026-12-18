import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES } from '../config/requestFields.js';

// One menu per role: a REQUESTER never sees approver links and the other way round.
const NAV = {
  [ROLES.REQUESTER]: [
    { to: '/requester', label: 'My requests' },
    { to: '/requests/new', label: 'New request' },
  ],
  [ROLES.APPROVER]: [{ to: '/approver', label: 'All requests' }],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className='app'>
      <header className='topbar'>
        <span className='brand'>Access<span>Portal</span></span>
        <nav>
          {(NAV[user.role] || []).map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className='who'>
          <span className='role-chip'>{user.role}</span>
          <span className='who-name'>{user.name || user.email}</span>
          <button className='btn btn-ghost' onClick={handleLogout}>Log out</button>
        </div>
      </header>
      <main className='content'>
        <Outlet />
      </main>
    </div>
  );
}
import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { logout } from '../features/auth/authSlice';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../features/notifications/notificationSlice';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100'
  }`;

const Navbar = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { items } = useAppSelector((state) => state.notifications);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const unreadCount = items.filter((n) => !n.isRead).length;

  useEffect(() => {
    if (!user) return;
    dispatch(fetchNotifications());
    const interval = setInterval(() => dispatch(fetchNotifications()), 60000);
    return () => clearInterval(interval);
  }, [user, dispatch]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  if (!user) return null;

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-8">
          <span className="font-display text-xl font-bold text-primary-700">TaskFlow</span>
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
            {user.role === 'Admin' && (
              <NavLink to="/employees" className={navLinkClass}>
                Employees
              </NavLink>
            )}
            <NavLink to="/tasks" className={navLinkClass}>
              Tasks
            </NavLink>
            {user.role === 'Admin' && (
              <NavLink to="/reports" className={navLinkClass}>
                Reports
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setOpen((o) => !o)}
              className="relative p-2 rounded-lg hover:bg-slate-100"
              aria-label="Notifications"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto card p-2">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-sm font-semibold">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      className="text-xs text-primary-600 hover:underline"
                      onClick={() => dispatch(markAllNotificationsRead())}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {items.length === 0 ? (
                  <p className="text-sm text-slate-500 px-2 py-4 text-center">No notifications yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {items.map((n) => (
                      <li
                        key={n.id}
                        onClick={() => !n.isRead && dispatch(markNotificationRead(n.id))}
                        className={`px-2 py-2 text-sm rounded-lg cursor-pointer ${
                          n.isRead ? 'text-slate-500' : 'bg-primary-50 text-slate-800 font-medium'
                        }`}
                      >
                        {n.message}
                        <div className="text-xs text-slate-400 mt-0.5">
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-sm font-semibold">{user.fullName}</span>
            <span className="text-xs text-slate-500">{user.role}</span>
          </div>
          <button onClick={handleLogout} className="btn-secondary !px-3 !py-1.5">
            Logout
          </button>
        </div>
      </div>
      <nav className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto">
        <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
        {user.role === 'Admin' && <NavLink to="/employees" className={navLinkClass}>Employees</NavLink>}
        <NavLink to="/tasks" className={navLinkClass}>Tasks</NavLink>
        {user.role === 'Admin' && <NavLink to="/reports" className={navLinkClass}>Reports</NavLink>}
      </nav>
    </header>
  );
};

export default Navbar;

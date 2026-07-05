import { useEffect, useState } from 'react';
import { useAppSelector } from '../app/hooks';
import api from '../services/api';

interface AdminStats {
  totalEmployees: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
}

interface EmployeeStats {
  myTasks: number;
  completed: number;
  pending: number;
  overdue: number;
}

const StatCard = ({ label, value, accent }: { label: string; value: number; accent: string }) => (
  <div className="card p-6">
    <p className="text-sm text-slate-500">{label}</p>
    <p className={`text-3xl font-bold mt-2 font-display ${accent}`}>{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [employeeStats, setEmployeeStats] = useState<EmployeeStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'Admin') {
          const { data } = await api.get('/dashboard/admin');
          setAdminStats(data);
        } else {
          const { data } = await api.get('/dashboard/employee');
          setEmployeeStats(data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl font-bold text-slate-900">
        Welcome back, {user?.fullName?.split(' ')[0]}
      </h1>
      <p className="text-slate-500 mt-1">
        {user?.role === 'Admin'
          ? "Here's an overview of your team's task activity."
          : "Here's a summary of your tasks."}
      </p>

      {loading ? (
        <p className="text-slate-400 mt-8">Loading stats...</p>
      ) : user?.role === 'Admin' && adminStats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <StatCard label="Total Employees" value={adminStats.totalEmployees} accent="text-primary-700" />
          <StatCard label="Total Tasks" value={adminStats.totalTasks} accent="text-slate-800" />
          <StatCard label="Completed Tasks" value={adminStats.completedTasks} accent="text-emerald-600" />
          <StatCard label="Pending Tasks" value={adminStats.pendingTasks} accent="text-amber-600" />
        </div>
      ) : employeeStats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <StatCard label="My Tasks" value={employeeStats.myTasks} accent="text-primary-700" />
          <StatCard label="Completed" value={employeeStats.completed} accent="text-emerald-600" />
          <StatCard label="Pending" value={employeeStats.pending} accent="text-amber-600" />
          <StatCard label="Overdue" value={employeeStats.overdue} accent="text-red-600" />
        </div>
      ) : null}
    </div>
  );
};

export default Dashboard;

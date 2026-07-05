import { useEffect, useState } from 'react';
import api from '../services/api';

type ReportType = 'completed' | 'pending' | 'employee-wise';

interface ReportRow {
  TaskID: number;
  Title: string;
  Description: string;
  Priority: string;
  Status: string;
  StartDate: string;
  DueDate: string;
  EmployeeName: string;
  EmployeeEmail: string;
  Department: string;
}

const reportLabels: Record<ReportType, string> = {
  completed: 'Completed Tasks',
  pending: 'Pending Tasks',
  'employee-wise': 'Employee-wise Tasks',
};

const Reports = () => {
  const [type, setType] = useState<ReportType>('completed');
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadReport = async (reportType: ReportType) => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports', { params: { type: reportType, format: 'json' } });
      setRows(data.report);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport(type);
  }, [type]);

  const handleExport = async (format: 'excel' | 'csv') => {
    const response = await api.get('/reports', {
      params: { type, format },
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${type}-report.${format === 'excel' ? 'xlsx' : 'csv'}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-slate-500 mt-1">Generate and export task reports.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => handleExport('excel')}>
            Export Excel
          </button>
          <button className="btn-secondary" onClick={() => handleExport('csv')}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {(Object.keys(reportLabels) as ReportType[]).map((key) => (
          <button
            key={key}
            onClick={() => setType(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              type === key ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {reportLabels[key]}
          </button>
        ))}
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Start</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Department</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No data for this report.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.TaskID} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{row.Title}</td>
                  <td className="px-4 py-3 text-slate-600">{row.Priority}</td>
                  <td className="px-4 py-3 text-slate-600">{row.Status}</td>
                  <td className="px-4 py-3 text-slate-600">{row.StartDate}</td>
                  <td className="px-4 py-3 text-slate-600">{row.DueDate}</td>
                  <td className="px-4 py-3 text-slate-600">{row.EmployeeName}</td>
                  <td className="px-4 py-3 text-slate-600">{row.Department}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;

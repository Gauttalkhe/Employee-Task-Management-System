import { FormEvent, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  clearEmployeeError,
} from '../features/employees/employeeSlice';
import { Employee } from '../types';

const emptyForm = { name: '', email: '', department: '', designation: '', password: '' };

const Employees = () => {
  const dispatch = useAppDispatch();
  const { employees, pagination, loading, error } = useAppSelector((state) => state.employees);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [createdInfo, setCreatedInfo] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchEmployees({ search, sortBy, order, page, limit: 10 }));
  }, [dispatch, search, sortBy, order, page]);

  const openCreateModal = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setCreatedInfo(null);
    setShowModal(true);
  };

  const openEditModal = (employee: Employee) => {
    setEditing(employee);
    setForm({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      password: '',
    });
    setFormError('');
    setCreatedInfo(null);
    setShowModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (editing) {
      const result = await dispatch(
        updateEmployee({
          id: editing.id,
          payload: {
            name: form.name,
            email: form.email,
            department: form.department,
            designation: form.designation,
          },
        })
      );
      if (updateEmployee.fulfilled.match(result)) {
        setShowModal(false);
        dispatch(fetchEmployees({ search, sortBy, order, page, limit: 10 }));
      } else {
        setFormError(result.payload as string);
      }
    } else {
      const result = await dispatch(
        createEmployee({
          name: form.name,
          email: form.email,
          department: form.department,
          designation: form.designation,
          password: form.password || undefined,
        })
      );
      if (createEmployee.fulfilled.match(result)) {
        const payload: any = result.payload;
        if (payload.temporaryPassword) {
          setCreatedInfo(`Employee created. Temporary password: ${payload.temporaryPassword}`);
        } else {
          setShowModal(false);
        }
        dispatch(fetchEmployees({ search, sortBy, order, page, limit: 10 }));
      } else {
        setFormError(result.payload as string);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this employee? This will also remove their login access.')) return;
    dispatch(deleteEmployee(id));
  };

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setOrder('ASC');
    }
  };

  const sortIndicator = (field: string) => (sortBy === field ? (order === 'ASC' ? ' ▲' : ' ▼') : '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Employees</h1>
          <p className="text-slate-500 mt-1">Manage your team's employee records.</p>
        </div>
        <button className="btn-primary" onClick={openCreateModal}>
          + Add Employee
        </button>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <input
          className="input sm:max-w-xs"
          placeholder="Search by name, email, department..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {error && <div className="mt-4 bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>}

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 cursor-pointer select-none" onClick={() => toggleSort('name')}>
                Name{sortIndicator('name')}
              </th>
              <th className="px-4 py-3 cursor-pointer select-none" onClick={() => toggleSort('email')}>
                Email{sortIndicator('email')}
              </th>
              <th className="px-4 py-3 cursor-pointer select-none" onClick={() => toggleSort('department')}>
                Department{sortIndicator('department')}
              </th>
              <th className="px-4 py-3 cursor-pointer select-none" onClick={() => toggleSort('designation')}>
                Designation{sortIndicator('designation')}
              </th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No employees found.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{emp.name}</td>
                  <td className="px-4 py-3 text-slate-600">{emp.email}</td>
                  <td className="px-4 py-3 text-slate-600">{emp.department}</td>
                  <td className="px-4 py-3 text-slate-600">{emp.designation}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button className="text-primary-600 hover:underline" onClick={() => openEditModal(emp)}>
                      Edit
                    </button>
                    <button className="text-red-600 hover:underline" onClick={() => handleDelete(emp.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-slate-500">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} employees)
          </span>
          <div className="space-x-2">
            <button
              className="btn-secondary !px-3 !py-1.5"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
            >
              Previous
            </button>
            <button
              className="btn-secondary !px-3 !py-1.5"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-30">
          <div className="card w-full max-w-md p-6">
            <h2 className="font-display text-lg font-bold mb-4">
              {editing ? 'Edit Employee' : 'Add Employee'}
            </h2>
            {formError && (
              <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2 mb-4">{formError}</div>
            )}
            {createdInfo && (
              <div className="bg-emerald-50 text-emerald-700 text-sm rounded-lg px-3 py-2 mb-4">
                {createdInfo}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input
                  required
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  required
                  className="input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Department</label>
                <input
                  required
                  className="input"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Designation</label>
                <input
                  required
                  className="input"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                />
              </div>
              {!editing && (
                <div>
                  <label className="label">Initial Password (optional)</label>
                  <input
                    className="input"
                    placeholder="Defaults to Employee@123"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowModal(false);
                    dispatch(clearEmployeeError());
                  }}
                >
                  {createdInfo ? 'Close' : 'Cancel'}
                </button>
                {!createdInfo && (
                  <button type="submit" className="btn-primary">
                    {editing ? 'Save Changes' : 'Create Employee'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;

import { FormEvent, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchTasks, createTask, updateTask, deleteTask, clearTaskError } from '../features/tasks/taskSlice';
import { fetchEmployees } from '../features/employees/employeeSlice';
import { Task, TaskPriority, TaskStatus } from '../types';

const emptyForm = {
  title: '',
  description: '',
  priority: 'Medium' as TaskPriority,
  status: 'Pending' as TaskStatus,
  startDate: '',
  dueDate: '',
  assignedEmployeeId: '',
};

const priorityColors: Record<TaskPriority, string> = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-red-100 text-red-700',
};

const statusColors: Record<TaskStatus, string> = {
  Pending: 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-emerald-100 text-emerald-700',
};

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '');

const Tasks = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { tasks, loading, error } = useAppSelector((state) => state.tasks);
  const { employees } = useAppSelector((state) => state.employees);

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    dispatch(fetchTasks({ status: statusFilter, priority: priorityFilter, search }));
  }, [dispatch, statusFilter, priorityFilter, search]);

  useEffect(() => {
    if (user?.role === 'Admin') {
      dispatch(fetchEmployees({ limit: 100 }));
    }
  }, [dispatch, user]);

  const openCreateModal = () => {
    setEditing(null);
    setForm(emptyForm);
    setFile(null);
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (task: Task) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      startDate: task.startDate,
      dueDate: task.dueDate,
      assignedEmployeeId: String(task.assignedEmployeeId),
    });
    setFile(null);
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (new Date(form.dueDate) < new Date(form.startDate)) {
      setFormError('Due Date must not be earlier than Start Date.');
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('priority', form.priority);
    formData.append('status', form.status);
    formData.append('startDate', form.startDate);
    formData.append('dueDate', form.dueDate);
    if (form.assignedEmployeeId) formData.append('assignedEmployeeId', form.assignedEmployeeId);
    if (file) formData.append('attachment', file);

    if (editing) {
      const result = await dispatch(updateTask({ id: editing.id, formData }));
      if (updateTask.fulfilled.match(result)) {
        setShowModal(false);
      } else {
        setFormError(result.payload as string);
      }
    } else {
      const result = await dispatch(createTask(formData));
      if (createTask.fulfilled.match(result)) {
        setShowModal(false);
      } else {
        setFormError(result.payload as string);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this task?')) return;
    dispatch(deleteTask(id));
  };

  const isOverdue = (task: Task) =>
    task.status !== 'Completed' && new Date(task.dueDate) < new Date(new Date().toDateString());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-slate-500 mt-1">
            {user?.role === 'Admin' ? 'All tasks across the team.' : 'Tasks assigned to you.'}
          </p>
        </div>
        {user?.role === 'Admin' && (
          <button className="btn-primary" onClick={openCreateModal}>
            + New Task
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <input
          className="input sm:max-w-xs"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input sm:max-w-[180px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <select className="input sm:max-w-[180px]" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      {error && <div className="mt-4 bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        {loading ? (
          <p className="text-slate-400">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="text-slate-400">No tasks found.</p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-slate-800">{task.title}</h3>
                <div className="flex gap-1.5 flex-shrink-0">
                  <span className={`badge ${priorityColors[task.priority]}`}>{task.priority}</span>
                  <span className={`badge ${statusColors[task.status]}`}>{task.status}</span>
                </div>
              </div>
              {task.description && <p className="text-sm text-slate-500 mt-2">{task.description}</p>}
              <div className="text-xs text-slate-400 mt-3 space-y-1">
                <p>
                  {task.startDate} → {task.dueDate}
                  {isOverdue(task) && <span className="text-red-500 font-semibold ml-2">Overdue</span>}
                </p>
                {task.employee && <p>Assigned to: {task.employee.name}</p>}
                {task.attachmentPath && (
                  <p>
                    <a
                      href={`${API_ORIGIN}/uploads/${task.attachmentPath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      📎 {task.attachmentOriginalName || 'View attachment'}
                    </a>
                  </p>
                )}
              </div>
              <div className="flex gap-3 mt-4">
                {task.status !== 'Completed' && (
                  <button
                    className="text-emerald-600 text-sm hover:underline"
                    onClick={() => {
                      const formData = new FormData();
                      formData.append('status', 'Completed');
                      dispatch(updateTask({ id: task.id, formData }));
                    }}
                  >
                    Mark Complete
                  </button>
                )}
                {task.status !== 'Completed' && (
                  <button className="text-primary-600 text-sm hover:underline" onClick={() => openEditModal(task)}>
                    Edit
                  </button>
                )}
                {user?.role === 'Admin' && (
                  <button className="text-red-600 text-sm hover:underline" onClick={() => handleDelete(task.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-30 overflow-y-auto py-8">
          <div className="card w-full max-w-lg p-6">
            <h2 className="font-display text-lg font-bold mb-4">{editing ? 'Edit Task' : 'New Task'}</h2>
            {formError && (
              <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2 mb-4">{formError}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input
                  required
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Priority</label>
                  <select
                    className="input"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select
                    className="input"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Date</label>
                  <input
                    type="date"
                    required
                    className="input"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Due Date</label>
                  <input
                    type="date"
                    required
                    className="input"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  />
                </div>
              </div>
              {user?.role === 'Admin' && (
                <div>
                  <label className="label">Assigned Employee</label>
                  <select
                    required
                    className="input"
                    value={form.assignedEmployeeId}
                    onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}
                  >
                    <option value="">Select employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.department})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="label">Attachment (PDF, JPG, PNG — max 5MB)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="input"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); dispatch(clearTaskError()); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editing ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;

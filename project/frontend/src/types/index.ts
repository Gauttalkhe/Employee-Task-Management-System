export type UserRole = 'Admin' | 'Employee';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  employeeId?: number;
}

export interface Employee {
  id: number;
  userId: number;
  name: string;
  email: string;
  department: string;
  designation: string;
  createdAt?: string;
  updatedAt?: string;
}

export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  startDate: string;
  dueDate: string;
  assignedEmployeeId: number;
  attachmentPath?: string;
  attachmentOriginalName?: string;
  employee?: Employee;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  taskId?: number;
  type: 'ASSIGNED' | 'DUE_SOON' | 'COMPLETED';
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

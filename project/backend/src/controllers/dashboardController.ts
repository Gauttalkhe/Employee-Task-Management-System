import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Employee, Task } from '../models';

export const getAdminDashboard = async (_req: Request, res: Response) => {
  try {
    const totalEmployees = await Employee.count();
    const totalTasks = await Task.count();
    const completedTasks = await Task.count({ where: { status: 'Completed' } });
    const pendingTasks = await Task.count({ where: { status: { [Op.in]: ['Pending', 'In Progress'] } } });

    return res.json({
      totalEmployees,
      totalTasks,
      completedTasks,
      pendingTasks,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to load dashboard.', error: error.message });
  }
};

export const getEmployeeDashboard = async (req: Request, res: Response) => {
  try {
    const employeeId = req.user!.employeeId;
    const today = new Date().toISOString().split('T')[0];

    const myTasks = await Task.count({ where: { assignedEmployeeId: employeeId } });
    const completed = await Task.count({ where: { assignedEmployeeId: employeeId, status: 'Completed' } });
    const pending = await Task.count({
      where: { assignedEmployeeId: employeeId, status: { [Op.in]: ['Pending', 'In Progress'] } },
    });
    const overdue = await Task.count({
      where: {
        assignedEmployeeId: employeeId,
        status: { [Op.ne]: 'Completed' },
        dueDate: { [Op.lt]: today },
      },
    });

    return res.json({ myTasks, completed, pending, overdue });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to load dashboard.', error: error.message });
  }
};

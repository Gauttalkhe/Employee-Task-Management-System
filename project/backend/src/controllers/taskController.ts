import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Task, Employee, Notification } from '../models';

const createNotification = async (userId: number, taskId: number, type: 'ASSIGNED' | 'DUE_SOON' | 'COMPLETED', message: string) => {
  await Notification.create({ userId, taskId, type, message, isRead: false });
};

// GET /api/tasks
export const getTasks = async (req: Request, res: Response) => {
  try {
    const { status, priority, search = '' } = req.query;
    const currentUser = req.user!;

    const whereClause: any = {};

    if (currentUser.role === 'Employee') {
      whereClause.assignedEmployeeId = currentUser.employeeId;
    }

    if (status) whereClause.status = status;
    if (priority) whereClause.priority = priority;
    if (search) {
      whereClause.title = { [Op.like]: `%${search}%` };
    }

    const tasks = await Task.findAll({
      where: whereClause,
      include: [{ model: Employee, as: 'employee', attributes: ['id', 'name', 'email', 'department'] }],
      order: [['dueDate', 'ASC']],
    });

    return res.json({ tasks });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch tasks.', error: error.message });
  }
};

export const getTaskById = async (req: Request, res: Response) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Employee, as: 'employee', attributes: ['id', 'name', 'email', 'department'] }],
    });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const currentUser = req.user!;
    if (currentUser.role === 'Employee' && task.assignedEmployeeId !== currentUser.employeeId) {
      return res.status(403).json({ message: 'You do not have access to this task.' });
    }

    return res.json({ task });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch task.', error: error.message });
  }
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const { title, description, priority, status, startDate, dueDate, assignedEmployeeId } = req.body;

    if (!title || !startDate || !dueDate || !assignedEmployeeId) {
      return res.status(400).json({ message: 'Title, start date, due date, and assigned employee are required.' });
    }

    if (new Date(dueDate) < new Date(startDate)) {
      return res.status(400).json({ message: 'Due Date must not be earlier than Start Date.' });
    }

    const employee = await Employee.findByPk(assignedEmployeeId);
    if (!employee) return res.status(404).json({ message: 'Assigned employee not found.' });

    const file = req.file as Express.Multer.File | undefined;

    const task = await Task.create({
      title,
      description,
      priority: priority || 'Medium',
      status: status || 'Pending',
      startDate,
      dueDate,
      assignedEmployeeId,
      attachmentPath: file ? file.filename : undefined,
      attachmentOriginalName: file ? file.originalname : undefined,
    });

    await createNotification(
      employee.userId,
      task.id,
      'ASSIGNED',
      `You have been assigned a new task: "${task.title}".`
    );

    return res.status(201).json({ message: 'Task created successfully.', task });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create task.', error: error.message });
  }
};

export const updateTask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const currentUser = req.user!;
    if (currentUser.role === 'Employee' && task.assignedEmployeeId !== currentUser.employeeId) {
      return res.status(403).json({ message: 'You do not have access to this task.' });
    }

    if (task.status === 'Completed') {
      return res.status(400).json({ message: 'Completed tasks cannot be edited.' });
    }

    const { title, description, priority, status, startDate, dueDate, assignedEmployeeId } = req.body;

    const newStartDate = startDate ?? task.startDate;
    const newDueDate = dueDate ?? task.dueDate;

    if (new Date(newDueDate) < new Date(newStartDate)) {
      return res.status(400).json({ message: 'Due Date must not be earlier than Start Date.' });
    }

    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.priority = priority ?? task.priority;
    task.startDate = newStartDate;
    task.dueDate = newDueDate;

    if (currentUser.role === 'Admin' && assignedEmployeeId) {
      task.assignedEmployeeId = assignedEmployeeId;
    }

    if (status) task.status = status;

    const file = req.file as Express.Multer.File | undefined;
    if (file) {
      task.attachmentPath = file.filename;
      task.attachmentOriginalName = file.originalname;
    }

    await task.save();

    if (task.status === 'Completed') {
      const employee = await Employee.findByPk(task.assignedEmployeeId);
      if (employee) {
        await createNotification(
          employee.userId,
          task.id,
          'COMPLETED',
          `Task "${task.title}" has been marked as complete.`
        );
      }
    }

    return res.json({ message: 'Task updated successfully.', task });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update task.', error: error.message });
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    await task.destroy();
    return res.json({ message: 'Task deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete task.', error: error.message });
  }
};

// Checks tasks due within 1 day and creates DUE_SOON notifications (called on a schedule)
export const checkDueSoonTasks = async () => {
  try {
    const now = new Date();
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const tasks = await Task.findAll({
      where: {
        status: { [Op.ne]: 'Completed' },
        dueDate: { [Op.lte]: oneDayFromNow.toISOString().split('T')[0] },
      },
    });

    for (const task of tasks) {
      const employee = await Employee.findByPk(task.assignedEmployeeId);
      if (!employee) continue;

      const existing = await Notification.findOne({
        where: { taskId: task.id, type: 'DUE_SOON' },
      });
      if (existing) continue;

      await createNotification(
        employee.userId,
        task.id,
        'DUE_SOON',
        `Task "${task.title}" is due within 1 day.`
      );
    }
  } catch (error) {
    console.error('Error checking due soon tasks:', error);
  }
};

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { Employee, User } from '../models';
import { isValidEmail } from '../utils/validators';

// GET /api/employees?search=&sortBy=&order=&page=&limit=
export const getEmployees = async (req: Request, res: Response) => {
  try {
    const { search = '', sortBy = 'createdAt', order = 'DESC', page = '1', limit = '10' } = req.query;

    const pageNum = Math.max(parseInt(page as string, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit as string, 10) || 10, 1);
    const offset = (pageNum - 1) * limitNum;

    const allowedSortFields = ['name', 'email', 'department', 'designation', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy as string) ? (sortBy as string) : 'createdAt';
    const sortOrder = (order as string).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const whereClause = search
      ? {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { department: { [Op.like]: `%${search}%` } },
            { designation: { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { rows, count } = await Employee.findAndCountAll({
      where: whereClause,
      order: [[sortField, sortOrder]],
      limit: limitNum,
      offset,
    });

    return res.json({
      employees: rows,
      pagination: {
        total: count,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(count / limitNum),
      },
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch employees.', error: error.message });
  }
};

export const getEmployeeById = async (req: Request, res: Response) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found.' });
    return res.json({ employee });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch employee.', error: error.message });
  }
};

// POST /api/employees - Admin creates an employee (also creates login credentials)
export const createEmployee = async (req: Request, res: Response) => {
  try {
    const { name, email, department, designation, password } = req.body;

    if (!name || !email || !department || !designation) {
      return res.status(400).json({ message: 'Name, email, department, and designation are required.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const defaultPassword = password || 'Employee@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const user = await User.create({
      fullName: name,
      email,
      password: hashedPassword,
      role: 'Employee',
    });

    const employee = await Employee.create({
      userId: user.id,
      name,
      email,
      department,
      designation,
    });

    return res.status(201).json({
      message: 'Employee created successfully.',
      employee,
      temporaryPassword: password ? undefined : defaultPassword,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create employee.', error: error.message });
  }
};

export const updateEmployee = async (req: Request, res: Response) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found.' });

    const { name, email, department, designation } = req.body;

    if (email && !isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (email && email !== employee.email) {
      const existing = await Employee.findOne({ where: { email } });
      if (existing) return res.status(409).json({ message: 'Email already in use.' });
    }

    employee.name = name ?? employee.name;
    employee.email = email ?? employee.email;
    employee.department = department ?? employee.department;
    employee.designation = designation ?? employee.designation;
    await employee.save();

    // Keep linked user record in sync
    const user = await User.findByPk(employee.userId);
    if (user) {
      user.fullName = employee.name;
      user.email = employee.email;
      await user.save();
    }

    return res.json({ message: 'Employee updated successfully.', employee });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update employee.', error: error.message });
  }
};

export const deleteEmployee = async (req: Request, res: Response) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found.' });

    const userId = employee.userId;
    await employee.destroy();
    await User.destroy({ where: { id: userId } });

    return res.json({ message: 'Employee deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete employee.', error: error.message });
  }
};

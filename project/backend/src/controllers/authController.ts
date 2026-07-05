import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Employee } from '../models';
import { isValidEmail, isValidPassword, passwordRequirementsMessage } from '../utils/validators';

const signToken = (payload: object, rememberMe: boolean) => {
  const expiresIn = rememberMe
    ? process.env.JWT_REMEMBER_EXPIRES_IN || '30d'
    : process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn,
  } as jwt.SignOptions);
};

export const register = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, confirmPassword, role, department, designation } = req.body;

    if (!fullName || !email || !password || !confirmPassword || !role) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (!['Admin', 'Employee'].includes(role)) {
      return res.status(400).json({ message: 'Role must be either Admin or Employee.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Password and confirm password do not match.' });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ message: passwordRequirementsMessage });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role,
    });

    // If registering as an Employee, auto-create an employee profile
    let employeeId: number | undefined;
    if (role === 'Employee') {
      const employee = await Employee.create({
        userId: user.id,
        name: fullName,
        email,
        department: department || 'Unassigned',
        designation: designation || 'Employee',
      });
      employeeId = employee.id;
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role, employeeId }, false);

    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, employeeId },
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Registration failed.', error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    let employeeId: number | undefined;
    if (user.role === 'Employee') {
      const employee = await Employee.findOne({ where: { userId: user.id } });
      employeeId = employee?.id;
    }

    const token = signToken(
      { id: user.id, email: user.email, role: user.role, employeeId },
      !!rememberMe
    );

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, employeeId },
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Login failed.', error: error.message });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findByPk(req.user!.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch profile.', error: error.message });
  }
};

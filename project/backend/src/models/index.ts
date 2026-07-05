import { sequelize } from '../config/db';
import User from './User';
import Employee from './Employee';
import Task from './Task';
import Notification from './Notification';

// Associations
User.hasOne(Employee, { foreignKey: 'userId', as: 'employeeProfile', onDelete: 'CASCADE' });
Employee.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Employee.hasMany(Task, { foreignKey: 'assignedEmployeeId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Employee, { foreignKey: 'assignedEmployeeId', as: 'employee' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Task.hasMany(Notification, { foreignKey: 'taskId', as: 'notifications', onDelete: 'SET NULL' });
Notification.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

export const syncModels = async () => {
  await sequelize.sync({ alter: true });
  console.log('Database models synced.');
};

export { User, Employee, Task, Notification };

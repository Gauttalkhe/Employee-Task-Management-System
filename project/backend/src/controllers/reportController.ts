import { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import { Task, Employee } from '../models';

type ReportType = 'completed' | 'pending' | 'employee-wise';

const fetchReportData = async (type: ReportType) => {
  if (type === 'completed') {
    return Task.findAll({
      where: { status: 'Completed' },
      include: [{ model: Employee, as: 'employee', attributes: ['name', 'email', 'department'] }],
      order: [['updatedAt', 'DESC']],
    });
  }
  if (type === 'pending') {
    return Task.findAll({
      where: { status: ['Pending', 'In Progress'] as any },
      include: [{ model: Employee, as: 'employee', attributes: ['name', 'email', 'department'] }],
      order: [['dueDate', 'ASC']],
    });
  }
  // employee-wise: all tasks grouped implicitly by employee (sorted)
  return Task.findAll({
    include: [{ model: Employee, as: 'employee', attributes: ['name', 'email', 'department'] }],
    order: [
      [{ model: Employee, as: 'employee' }, 'name', 'ASC'],
      ['dueDate', 'ASC'],
    ],
  });
};

const rowsToPlainData = (tasks: any[]) =>
  tasks.map((t) => ({
    TaskID: t.id,
    Title: t.title,
    Description: t.description || '',
    Priority: t.priority,
    Status: t.status,
    StartDate: t.startDate,
    DueDate: t.dueDate,
    EmployeeName: t.employee?.name || 'N/A',
    EmployeeEmail: t.employee?.email || 'N/A',
    Department: t.employee?.department || 'N/A',
  }));

// GET /api/reports?type=completed|pending|employee-wise&format=json|excel|csv
export const getReport = async (req: Request, res: Response) => {
  try {
    const type = (req.query.type as ReportType) || 'completed';
    const format = (req.query.format as string) || 'json';

    if (!['completed', 'pending', 'employee-wise'].includes(type)) {
      return res.status(400).json({ message: 'Invalid report type.' });
    }

    const tasks = await fetchReportData(type);
    const data = rowsToPlainData(tasks);

    if (format === 'json') {
      return res.json({ report: data });
    }

    const columns = [
      { header: 'Task ID', key: 'TaskID', width: 10 },
      { header: 'Title', key: 'Title', width: 25 },
      { header: 'Description', key: 'Description', width: 30 },
      { header: 'Priority', key: 'Priority', width: 12 },
      { header: 'Status', key: 'Status', width: 15 },
      { header: 'Start Date', key: 'StartDate', width: 15 },
      { header: 'Due Date', key: 'DueDate', width: 15 },
      { header: 'Employee Name', key: 'EmployeeName', width: 20 },
      { header: 'Employee Email', key: 'EmployeeEmail', width: 25 },
      { header: 'Department', key: 'Department', width: 18 },
    ];

    if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet(type);
      sheet.columns = columns;
      sheet.getRow(1).font = { bold: true };
      data.forEach((row) => sheet.addRow(row));

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=${type}-report.xlsx`);
      await workbook.xlsx.write(res);
      return res.end();
    }

    if (format === 'csv') {
      const header = columns.map((c) => c.header).join(',');
      const csvRows = data.map((row) =>
        columns
          .map((c) => {
            const val = (row as any)[c.key] ?? '';
            const escaped = String(val).replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(',')
      );
      const csvContent = [header, ...csvRows].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}-report.csv`);
      return res.send(csvContent);
    }

    return res.status(400).json({ message: 'Invalid format. Use json, excel, or csv.' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to generate report.', error: error.message });
  }
};

import { UserRole } from '../../models/User';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: UserRole;
        employeeId?: number;
      };
    }
  }
}

export {};

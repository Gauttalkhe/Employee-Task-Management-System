import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Employee, PaginationInfo } from '../../types';

interface EmployeeState {
  employees: Employee[];
  pagination: PaginationInfo | null;
  loading: boolean;
  error: string | null;
}

const initialState: EmployeeState = {
  employees: [],
  pagination: null,
  loading: false,
  error: null,
};

interface FetchParams {
  search?: string;
  sortBy?: string;
  order?: string;
  page?: number;
  limit?: number;
}

export const fetchEmployees = createAsyncThunk(
  'employees/fetch',
  async (params: FetchParams, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/employees', { params });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch employees.');
    }
  }
);

export const createEmployee = createAsyncThunk(
  'employees/create',
  async (payload: Partial<Employee> & { password?: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/employees', payload);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create employee.');
    }
  }
);

export const updateEmployee = createAsyncThunk(
  'employees/update',
  async ({ id, payload }: { id: number; payload: Partial<Employee> }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/employees/${id}`, payload);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update employee.');
    }
  }
);

export const deleteEmployee = createAsyncThunk(
  'employees/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/employees/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete employee.');
    }
  }
);

const employeeSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    clearEmployeeError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload.employees;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.filter((e) => e.id !== action.payload);
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearEmployeeError } = employeeSlice.actions;
export default employeeSlice.reducer;

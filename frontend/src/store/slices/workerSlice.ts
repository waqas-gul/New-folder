import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";
import type { Worker, WorkerState } from "../../types";

const initialState: WorkerState = {
  workers: [],
  loading: false,
  error: null,
};

export const fetchWorkers = createAsyncThunk(
  "workers/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/workers/");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch workers");
    }
  }
);

export const createWorker = createAsyncThunk(
  "workers/create",
  async (data: Partial<Worker>, { rejectWithValue }) => {
    try {
      const res = await api.post("/workers/", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create worker");
    }
  }
);

const workerSlice = createSlice({
  name: "workers",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchWorkers.fulfilled, (state, action) => {
        state.loading = false;
        state.workers = action.payload;
      })
      .addCase(fetchWorkers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createWorker.fulfilled, (state, action) => {
        state.workers.push(action.payload);
      });
  },
});

export default workerSlice.reducer;

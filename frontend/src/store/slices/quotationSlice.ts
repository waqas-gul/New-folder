import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";
import type { QuotationType, QuotationCreatePayload, QuotationState } from "../../types";

const initialState: QuotationState = {
  quotations: [],
  current: null,
  loading: false,
  error: null,
};

export const fetchQuotations = createAsyncThunk(
  "quotation/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/quotations/");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch quotations");
    }
  }
);

export const createQuotation = createAsyncThunk(
  "quotation/create",
  async (data: QuotationCreatePayload, { rejectWithValue }) => {
    try {
      const res = await api.post("/quotations/", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create quotation");
    }
  }
);

export const fetchQuotationById = createAsyncThunk(
  "quotation/fetchById",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await api.get(`/quotations/${id}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Quotation not found");
    }
  }
);

const quotationSlice = createSlice({
  name: "quotation",
  initialState,
  reducers: {
    clearCurrent: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuotations.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchQuotations.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.quotations = action.payload;
      })
      .addCase(fetchQuotations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createQuotation.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createQuotation.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        state.quotations = [action.payload, ...state.quotations];
      })
      .addCase(createQuotation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchQuotationById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchQuotationById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchQuotationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCurrent } = quotationSlice.actions;
export default quotationSlice.reducer;

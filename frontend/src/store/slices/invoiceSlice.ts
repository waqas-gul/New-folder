import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";
import type { InvoiceType, InvoiceCreatePayload, InvoiceState } from "../../types";

const initialState: InvoiceState = {
  invoices: [],
  current: null,
  loading: false,
  error: null,
};

export const fetchInvoices = createAsyncThunk(
  "invoice/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/invoices/");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch invoices");
    }
  }
);

export const createInvoice = createAsyncThunk(
  "invoice/create",
  async (data: InvoiceCreatePayload, { rejectWithValue }) => {
    try {
      const res = await api.post("/invoices/", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create invoice");
    }
  }
);

export const fetchInvoiceById = createAsyncThunk(
  "invoice/fetchById",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await api.get(`/invoices/${id}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Invoice not found");
    }
  }
);

const invoiceSlice = createSlice({
  name: "invoice",
  initialState,
  reducers: {
    clearCurrent: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.invoices = action.payload;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createInvoice.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        state.invoices = [action.payload, ...state.invoices];
      })
      .addCase(createInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchInvoiceById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchInvoiceById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchInvoiceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCurrent } = invoiceSlice.actions;
export default invoiceSlice.reducer;

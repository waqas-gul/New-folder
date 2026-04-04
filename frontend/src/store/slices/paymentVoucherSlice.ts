import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";
import type { PaymentVoucherType, PaymentVoucherCreatePayload, PaymentVoucherState } from "../../types";

const initialState: PaymentVoucherState = {
  paymentVouchers: [],
  current: null,
  loading: false,
  error: null,
};

export const fetchPaymentVouchers = createAsyncThunk(
  "paymentVoucher/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/payment-vouchers/");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch payment vouchers");
    }
  }
);

export const createPaymentVoucher = createAsyncThunk(
  "paymentVoucher/create",
  async (data: PaymentVoucherCreatePayload, { rejectWithValue }) => {
    try {
      const res = await api.post("/payment-vouchers/", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create payment voucher");
    }
  }
);

export const fetchPaymentVoucherById = createAsyncThunk(
  "paymentVoucher/fetchById",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await api.get(`/payment-vouchers/${id}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Payment voucher not found");
    }
  }
);

const paymentVoucherSlice = createSlice({
  name: "paymentVoucher",
  initialState,
  reducers: {
    clearCurrent: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentVouchers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPaymentVouchers.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.paymentVouchers = action.payload;
      })
      .addCase(fetchPaymentVouchers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createPaymentVoucher.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createPaymentVoucher.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        state.paymentVouchers = [action.payload, ...state.paymentVouchers];
      })
      .addCase(createPaymentVoucher.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPaymentVoucherById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPaymentVoucherById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchPaymentVoucherById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCurrent } = paymentVoucherSlice.actions;
export default paymentVoucherSlice.reducer;

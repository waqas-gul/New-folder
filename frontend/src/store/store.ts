import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import projectReducer from "./slices/projectSlice";
import workerReducer from "./slices/workerSlice";
import userReducer from "./slices/userSlice";
import customerReducer from "./slices/customerSlice";
import invoiceReducer from "./slices/invoiceSlice";
import quotationReducer from "./slices/quotationSlice";
import paymentVoucherReducer from "./slices/paymentVoucherSlice";
import materialReducer from "./slices/materialSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectReducer,
    workers: workerReducer,
    users: userReducer,
    customers: customerReducer,
    invoice: invoiceReducer,
    quotation: quotationReducer,
    paymentVoucher: paymentVoucherReducer,
    materials: materialReducer,
  },
});

// Subscribe to store changes for debugging
store.subscribe(() => {
  const state = store.getState();
  console.log("📊 [Redux State] Auth state updated:", {
    isAuthenticated: state.auth.isAuthenticated,
    hasToken: !!state.auth.token,
    token: state.auth.token ? state.auth.token.substring(0, 20) + "..." : null,
    loading: state.auth.loading,
  });
});

console.log("📦 [Redux] Store configured successfully");

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

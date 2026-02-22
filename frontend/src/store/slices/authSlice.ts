import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";
import type { AuthState, User } from "../../types";

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem("token"),
  isAuthenticated: !!localStorage.getItem("token"),
  loading: false,
};

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials: { username: string; password: string }, { rejectWithValue }) => {
    try {
      console.log("🔐 [Frontend] Login attempt started for:", credentials.username);
      
      const form = new FormData();
      form.append("username", credentials.username);
      form.append("password", credentials.password);
      
      console.log("📤 [Frontend] Sending login request to backend...");
      const res = await api.post("/users/login", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      console.log("✅ [Frontend] Login response received:", res.data);
      console.log("✅ [Frontend] Token saved:", res.data.access_token ? "Yes" : "No");
      
      return res.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || "Login failed";
      console.error("❌ [Frontend] Login error:", {
        status: err.response?.status,
        message: errorMsg,
        fullError: err
      });
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchCurrentUser = createAsyncThunk("auth/me", async () => {
  const res = await api.get("/users/");
  return res.data[0] as User;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { 
        console.log("⏳ [Frontend] loginUser pending...");
        state.loading = true; 
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        console.log("✅ [Frontend] loginUser fulfilled");
        console.log("   - access_token:", action.payload.access_token ? "Received" : "Missing");
        console.log("   - token_type:", action.payload.token_type || "Not provided");
        state.loading = false;
        state.token = action.payload.access_token;
        state.isAuthenticated = true;
        localStorage.setItem("token", action.payload.access_token);
        console.log("💾 [Frontend] Token saved to localStorage");
      })
      .addCase(loginUser.rejected, (state, action) => { 
        console.error("❌ [Frontend] loginUser rejected:", action.payload);
        state.loading = false; 
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => { 
        console.log("👤 [Frontend] Current user loaded:", action.payload.email);
        state.user = action.payload; 
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

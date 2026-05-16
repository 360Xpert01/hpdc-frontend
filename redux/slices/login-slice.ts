import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { axiosInstance } from "@/lib/axios/axios-instance";
import type { HpdcUser } from "@/hooks/use-auth";

export interface LoginState {
  user: HpdcUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: LoginState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

/** Login thunk — POSTs to /auth/login, stores user + accessToken in Redux. */
export const loginUser = createAsyncThunk<
  { token: string; user: HpdcUser },
  { email: string; password: string },
  { rejectValue: string }
>("login/manual", async ({ email, password }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/login", { email, password });
    const { data } = response.data;
    return { token: data.accessToken, user: data.user };
  } catch (error: any) {
    const status = error.response?.status;
    const msg = error.response?.data?.message;
    if (status === 423) return rejectWithValue("locked");
    return rejectWithValue(msg || "Login failed");
  }
});

/** Register thunk — POSTs to /auth/register. */
export const registerUser = createAsyncThunk<
  { token: string; user: HpdcUser },
  {
    email: string;
    password: string;
    accountType: "company" | "individual";
    companyName?: string;
    contactName?: string;
    phone?: string;
    country?: string;
    sector?: string;
    crNumber?: string;
  },
  { rejectValue: string }
>("login/register", async (payload, { rejectWithValue }) => {
  try {
    const body: Record<string, unknown> = {
      email: payload.email,
      password: payload.password,
      accountType: payload.accountType,
    };
    if (payload.companyName) body.companyName = payload.companyName;
    if (payload.contactName) body.contactName = payload.contactName;
    if (payload.phone) body.phone = payload.phone;
    if (payload.country) body.country = payload.country;
    if (payload.sector) body.sector = payload.sector;
    if (payload.crNumber) body.companyRegistrationNumber = payload.crNumber;

    const response = await axiosInstance.post("/auth/register", body);
    const { data } = response.data;
    return { token: data.accessToken, user: data.user };
  } catch (error: any) {
    const status = error.response?.status;
    if (status === 409) return rejectWithValue("email_exists");
    return rejectWithValue(error.response?.data?.message || "Registration failed");
  }
});

/** Logout thunk — calls BE to blocklist the JWT, then clears Redux. */
export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  "login/logout",
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.post("/auth/logout");
    } catch {
      // always succeed locally even if BE call fails
    }
  }
);

const loginSlice = createSlice({
  name: "login",
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<{ token: string; user: HpdcUser }>) => {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isLoading = false;
      state.error = null;
    },
    clearLoginError: (state) => {
      state.error = null;
    },
    resetLoginState: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { loginSuccess, clearLoginError, resetLoginState } = loginSlice.actions;
export default loginSlice.reducer;

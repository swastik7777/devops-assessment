import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getTenants, addTenant, updateTenant, deleteTenant } from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import { DEFAULT_MESSAGES, ALERT_ICONS } from "../../shared/constants";
import { closeDrawer } from "./drawerSlice";
import Alert from "../../utils/Alert";

export const getAllTenants = createAsyncThunk(
  "tenant/getTenants",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getTenants();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addNewTenant = createAsyncThunk(
  "tenant/addTenant",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await addTenant(params);
      Alert(DEFAULT_MESSAGES.TENANT_ADDED, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateTenantDetails = createAsyncThunk(
  "tenant/updateTenant",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await updateTenant(params);
      Alert(DEFAULT_MESSAGES.TENANT_UPDATED, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const removeTenant = createAsyncThunk(
  "tenant/deleteTenant",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await deleteTenant(param);
      thunkAPI.dispatch(stopLoading());
      response?.data?.message
        ? Alert(response?.data?.message, ALERT_ICONS.WARNING)
        : Alert(DEFAULT_MESSAGES.TENANT_DELETED, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

const tenantSlice = createSlice({
  name: "tenant",
  initialState: {
    tenantsList: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(getAllTenants.pending, (state) => {
        state.tenantsList = [];
        state.error = null;
      })
      .addCase(getAllTenants.fulfilled, (state, action) => {
        state.tenantsList = action.payload;
      })
      .addCase(getAllTenants.rejected, (state, action) => {
        state.tenantsList = [];
        state.error = action.payload;
      });
  },
});

export default tenantSlice.reducer;

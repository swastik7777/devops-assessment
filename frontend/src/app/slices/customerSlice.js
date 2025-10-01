import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
} from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import { DEFAULT_MESSAGES, ALERT_ICONS } from "../../shared/constants";
import Alert from "../../utils/Alert";

export const getAllCustomers = createAsyncThunk(
  "customer/getCustomers",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getCustomers();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addNewCustomer = createAsyncThunk(
  "customer/addCustomer",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    console.log("here", params);
    try {
      const response = await addCustomer(params);
      Alert(DEFAULT_MESSAGES.CUSTOMER_ADDED, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateCustomerDetails = createAsyncThunk(
  "customer/updateCustomer",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await updateCustomer(params);
      Alert(DEFAULT_MESSAGES.CUSTOMER_UPDATED, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const removeCustomer = createAsyncThunk(
  "customer/deleteCustomer",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await deleteCustomer(param);
      thunkAPI.dispatch(stopLoading());
      response?.data?.message
        ? Alert(response?.data?.message, ALERT_ICONS.WARNING)
        : Alert(DEFAULT_MESSAGES.CUSTOMER_DELETED, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

const customerSlice = createSlice({
  name: "customer",
  initialState: {
    customersList: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(getAllCustomers.pending, (state) => {
        state.customersList = [];
        state.error = null;
      })
      .addCase(getAllCustomers.fulfilled, (state, action) => {
        state.customersList = action.payload;
      })
      .addCase(getAllCustomers.rejected, (state, action) => {
        state.customersList = [];
        state.error = action.payload;
      });
  },
});

export default customerSlice.reducer;

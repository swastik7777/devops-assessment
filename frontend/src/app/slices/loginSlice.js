import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { login } from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import SessionService from "../../utils/SessionService";
import Alert from "../../utils/Alert";
import { ALERT_ICONS, DEFAULT_MESSAGES } from "../../shared/constants";
export const loginUser = createAsyncThunk(
  "login/loginUser",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await login(params);
      SessionService.setToken(response?.data?.access_token);
      SessionService.setUserData(response?.data?.data);
      SessionService.setLogin(true);
      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.LOGIN_SUCCESSFUL, ALERT_ICONS.SUCCESS);
      return response.data;
    } catch (error) {
      console.log(error);
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

const loginSlice = createSlice({
  name: "login",
  initialState: {},
  reducers: {},
});

export default loginSlice.reducer;

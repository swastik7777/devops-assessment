import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getModules,
  addAnswers,
  getModulesByProject,
  exportProjectAnswers,
} from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import { DEFAULT_MESSAGES, ALERT_ICONS } from "../../shared/constants";
import Alert from "../../utils/Alert";

export const getAllModules = createAsyncThunk(
  "assessment/getModules",
  async (id, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getModules(id);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addModuleAnswers = createAsyncThunk(
  "assessment/addAnswers",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await addAnswers(params.data, params.id);
      Alert(DEFAULT_MESSAGES.MODULE_ANSWERS_ADDED, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getProjectModules = createAsyncThunk(
  "assessment/getModulesByProject",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getModulesByProject(
        params.projectId,
        params.moduleId
      );
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const exportAnswers = createAsyncThunk(
  "assessment/exportProjectAnswers",
  async (id, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await exportProjectAnswers(id);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

const assessmentSlice = createSlice({
  name: "assessment",
  initialState: {
    modules: [],
    answersList: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(getAllModules.pending, (state) => {
        state.modules = [];
        state.error = null;
      })
      .addCase(getAllModules.fulfilled, (state, action) => {
        state.modules = action.payload;
      })
      .addCase(getAllModules.rejected, (state, action) => {
        state.modules = [];
        state.error = action.payload;
      })
      .addCase(getProjectModules.pending, (state) => {
        state.answersList = [];
        state.error = null;
      })
      .addCase(getProjectModules.fulfilled, (state, action) => {
        state.answersList = action.payload;
      })
      .addCase(getProjectModules.rejected, (state, action) => {
        state.answersList = [];
        state.error = action.payload;
      });
  },
});

export default assessmentSlice.reducer;

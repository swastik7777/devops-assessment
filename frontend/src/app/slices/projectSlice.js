import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getProjects, addProject, updateProject, deleteProject } from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import { DEFAULT_MESSAGES, ALERT_ICONS } from "../../shared/constants";
import Alert from "../../utils/Alert";

export const getAllProjects = createAsyncThunk(
  "project/getProjects",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getProjects(params);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addNewProject = createAsyncThunk(
  "project/addProject",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await addProject(params);
      Alert(DEFAULT_MESSAGES.PROJECT_ADDED, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      alert(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateProjectDetails = createAsyncThunk(
  "project/updateProject",
  async (params, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await updateProject(params);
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

export const removeProject = createAsyncThunk(
  "project/deleteProject",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await deleteProject(param);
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

const projectSlice = createSlice({
  name: "project",
  initialState: {
    projectsList: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(getAllProjects.pending, (state) => {
        state.projectsList = [];
        state.error = null;
      })
      .addCase(getAllProjects.fulfilled, (state, action) => {
        state.projectsList = action.payload;
      })
      .addCase(getAllProjects.rejected, (state, action) => {
        state.projectsList = [];
        state.error = action.payload;
      });
  },
});

export default projectSlice.reducer;

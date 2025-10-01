import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteActivities,
  getAllActivities,
  getAllDetailedActivities,
  getAllSubActivities,
  postActivities,
  postSubActivities,
  putActivities,
  putSubActivities,
  getAllActivityFeeds,
} from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import Alert from "../../utils/Alert";
import { ALERT_ICONS, DEFAULT_MESSAGES } from "../../shared/constants";

export const getActivities = createAsyncThunk(
  "activities/getActivities",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getAllActivities();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getDetailedActivities = createAsyncThunk(
  "activities/getDetailedActivities",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getAllDetailedActivities();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getActivityFeed = createAsyncThunk(
  "activities/getActivityFeed",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getAllActivityFeeds(param);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const postActivity = createAsyncThunk(
  "activities/postActivity",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await postActivities(param);
      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.ACTIVITY_ADDED, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const postSubActivity = createAsyncThunk(
  "activities/postSubActivity",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await postSubActivities(param);
      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.ACTIVITY_ADDED, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const putActivity = createAsyncThunk(
  "activities/putActivity",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await putActivities(param, param.id);
      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.ACTIVITY_UPDATED, ALERT_ICONS.SUCCESS);

      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const putSubActivity = createAsyncThunk(
  "activities/putSubActivity",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await putSubActivities(param, param.id);
      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.ACTIVITY_UPDATED, ALERT_ICONS.SUCCESS);

      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getSubActivities = createAsyncThunk(
  "activities/getSubActivities",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getAllSubActivities();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteActivity = createAsyncThunk(
  "activities/deleteActivity",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await deleteActivities(param);
      thunkAPI.dispatch(stopLoading());
      response?.data?.message
        ? Alert(response?.data?.message, ALERT_ICONS.WARNING)
        : Alert(DEFAULT_MESSAGES.ACTIVITY_DELETED, ALERT_ICONS.SUCCESS);

      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

const activitySlice = createSlice({
  name: "activities",
  initialState: {
    activityData: [],
    subActivitiesData: [],
    detailedActivityData: [],
    activityFeedData: [],
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(getActivities.pending, (state) => {
        state.activityData = [];
        state.error = null;
      })
      .addCase(getActivities.fulfilled, (state, action) => {
        state.activityData = action.payload;
      })
      .addCase(getActivities.rejected, (state, action) => {
        state.activityData = [];
        state.error = action.payload;
      })
      .addCase(getSubActivities.pending, (state) => {
        state.subActivitiesData = [];
        state.error = null;
      })
      .addCase(getSubActivities.fulfilled, (state, action) => {
        state.subActivitiesData = action.payload;
      })
      .addCase(getSubActivities.rejected, (state, action) => {
        state.subActivitiesData = [];
        state.error = action.payload;
      })
      .addCase(getDetailedActivities.pending, (state) => {
        state.detailedActivityData = [];
        state.error = null;
      })
      .addCase(getDetailedActivities.fulfilled, (state, action) => {
        state.detailedActivityData = action.payload;
      })
      .addCase(getDetailedActivities.rejected, (state, action) => {
        state.detailedActivityData = [];
        state.error = action.payload;
      })
      .addCase(getActivityFeed.pending, (state) => {
        state.activityFeedData = [];
        state.error = null;
      })
      .addCase(getActivityFeed.fulfilled, (state, action) => {
        state.activityFeedData = action.payload;
      })
      .addCase(getActivityFeed.rejected, (state, action) => {
        state.activityFeedData = [];
        state.error = action.payload;
      });
  },
});

export default activitySlice.reducer;

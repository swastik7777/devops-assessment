import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteUser,
  getAllUsers,
  getUserDetails,
  postUserBadges,
  putUser,
  getAllManagers,
  assignManagerToUser,
  getUserProgress,
  selfImprovement,
  getSelfImprovement,
} from "../api";
import { startLoading, stopLoading } from "./loaderSlice";
import SessionService from "../../utils/SessionService";
import Alert from "../../utils/Alert";
import { ALERT_ICONS, DEFAULT_MESSAGES } from "../../shared/constants";

export const getUserData = createAsyncThunk(
  "user/getUserData",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const id = SessionService.getUserId();
      const response = await getUserDetails(id);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getUserProgressData = createAsyncThunk(
  "user/getUserProgressData",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const id = SessionService.getUserId();
      const response = await getUserProgress(param, id);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const assignManager = createAsyncThunk(
  "user/assignManager",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());

    const formData = new FormData();

    Object.keys(param).forEach((key) => {
      if (param[key] instanceof File) {
        formData.append(key, param[key]);
      } else {
        formData.append(key, param[key]);
      }
    });
    try {
      const response = await assignManagerToUser(formData);
      Alert(DEFAULT_MESSAGES.ASSIGN_MANAGER, ALERT_ICONS.SUCCESS);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      // Error handling
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getManagersData = createAsyncThunk(
  "user/getManagersData",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getAllManagers();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getSelfImprovementData = createAsyncThunk(
  "user/getSelfImprovementData",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const id = SessionService.getUserId();
      const response = await getSelfImprovement(id);
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getAllUsersData = createAsyncThunk(
  "user/getAllUsersData",
  async (_, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await getAllUsers();
      thunkAPI.dispatch(stopLoading());
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateUser = createAsyncThunk(
  "user/updateUser",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const id = param.id;
      delete param.id;
      const formData = new FormData();
      for (const key in param) {
        if (param.hasOwnProperty(key) && key !== "profile_picture") {
          formData.append(key, param[key]);
        }
      }

      if (param.profile_picture && param.profile_picture instanceof File) {
        formData.append("profile_picture", param.profile_picture);
      }

      const response = await putUser(formData, id);

      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.USER_UPDATED, ALERT_ICONS.SUCCESS);

      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const postSelfImprovement = createAsyncThunk(
  "user/postSelfImprovement",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const id = SessionService.getUserId();
      const response = await selfImprovement(param, id);

      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.SELF_IMPROVEMENT, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const removeUser = createAsyncThunk(
  "user/removeUser",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await deleteUser(param);
      thunkAPI.dispatch(stopLoading());
      response?.data?.message
        ? Alert(response?.data?.message, ALERT_ICONS.WARNING)
        : Alert(DEFAULT_MESSAGES.USER_DELETED, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const assignBadgeToUser = createAsyncThunk(
  "user/assignBadge",
  async (param, thunkAPI) => {
    thunkAPI.dispatch(startLoading());
    try {
      const response = await postUserBadges(param);
      thunkAPI.dispatch(stopLoading());
      Alert(DEFAULT_MESSAGES.BADGE_ASSIGNED, ALERT_ICONS.SUCCESS);
      return response?.data;
    } catch (error) {
      thunkAPI.dispatch(stopLoading());
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState: {
    data: {},
    error: null,
    allUsersData: [],
    allManagers: [],
    progressData: [],
    userImprovementData: {},
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(getUserData.pending, (state) => {
        state.data = {};
        state.error = null;
      })
      .addCase(getUserData.fulfilled, (state, action) => {
        state.data = action.payload;
      })
      .addCase(getUserData.rejected, (state, action) => {
        state.data = {};
        state.error = action.payload;
      })
      .addCase(getAllUsersData.pending, (state) => {
        state.allUsersData = [];
        state.error = null;
      })
      .addCase(getAllUsersData.fulfilled, (state, action) => {
        state.allUsersData = action.payload;
      })
      .addCase(getAllUsersData.rejected, (state, action) => {
        state.allUsersData = [];
        state.error = action.payload;
      })
      .addCase(getManagersData.pending, (state) => {
        state.allManagers = {};
        state.error = null;
      })
      .addCase(getManagersData.fulfilled, (state, action) => {
        state.allManagers = action.payload;
      })
      .addCase(getManagersData.rejected, (state, action) => {
        state.allManagers = {};
        state.error = action.payload;
      })
      .addCase(getUserProgressData.pending, (state) => {
        state.progressData = {};
        state.error = null;
      })
      .addCase(getUserProgressData.fulfilled, (state, action) => {
        state.progressData = action.payload;
      })
      .addCase(getUserProgressData.rejected, (state, action) => {
        state.progressData = {};
        state.error = action.payload;
      })
      .addCase(getSelfImprovementData.pending, (state) => {
        state.userImprovementData = {};
        state.error = null;
      })
      .addCase(getSelfImprovementData.fulfilled, (state, action) => {
        state.userImprovementData = action.payload;
      })
      .addCase(getSelfImprovementData.rejected, (state, action) => {
        state.userImprovementData = {};
        state.error = action.payload;
      });
  },
});

export default userSlice.reducer;

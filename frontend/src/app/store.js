import { configureStore } from "@reduxjs/toolkit";
import loaderReducer from "./slices/loaderSlice";
import loginReducer from "./slices/loginSlice";
import drawerReducer from "./slices/drawerSlice";
import assessmentReducer from "./slices/assessmentSlice";
import tenantReducer from "./slices/tenantSlice";
import customerReducer from "./slices/customerSlice";
import projectReducer from "./slices/projectSlice";

export const store = configureStore({
  reducer: {
    loader: loaderReducer,
    login: loginReducer,
    drawer: drawerReducer,
    assessment: assessmentReducer,
    tenant: tenantReducer,
    customer: customerReducer,
    project: projectReducer,
  },
});

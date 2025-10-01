export const APP_NAME = "RISE-TOGETHER-APP-LOCAL";
export const BASE_URL = "http://127.0.0.1:5000";
export const CLIENT_ID = "c7cdc676-658f-4ec3-9266-2d6343e352c2";
export const AUTHORITY =
  "https://login.microsoftonline.com/7cad185a-c463-46e3-ae25-fec131d6f066";
export const REDIRECT_URL = "http://localhost:5173/";

// export const APP_NAME = "RISE-TOGETHER-APP";
// export const BASE_URL = "https://risetogether.ddns.net/api";
// export const CLIENT_ID = "7079419e-ae3f-4cec-97d9-848babd79ea9";
// export const AUTHORITY =
//   "https://login.microsoftonline.com/7cad185a-c463-46e3-ae25-fec131d6f066";
// export const REDIRECT_URL = "https://risetogether.ddns.net/";

export const ROUTE_PATH = {
  HOME: "/home",
  DASHBOARD: "/dashboard",
  TENANTS: "/tenants",
  CHALLENGES: "/challenges",
  OVERALL: "/overall",
  LOGIN: "/",
  ADMIN_DASHBOARD: "/admin/dashboard",
  ACTIVITY: "/admin/activity",
  BADGES: "/admin/badges",
  CUSTOMERS: "/customers",
  REQUESTS: "/admin/submissions",
  ACCEPTED_CHALLENGES: "/admin/accepted-challenges",
  PROFILE: "/profile",
  SET_MANAGER: "/assignManager",
  PROJECTS: "/projects",
  PROJECT_ASSESSMENT: `/projects/:id`,
  ErrorPage: "*",
};

export const USER_ROLE = {
  USER: "USER",
  ADMIN: "ADMIN",
  MANAGER: "manager",
};

export const APP_LOCAL_STORAGE = {
  user: "user",
  token: "token",
  refresh_token: "refresh_token",
  permissions: "permissions",
  login: "logged_in",
  user_id: "user_id",
  tenant_id: "tenant_id",
  sso_id: "sso_id",
  profile_picture: "profile_picture",
};

export const API_ENDPOINT = {
  LOGIN: "/login",
  CHALLENGES: "/challenges",
  USERS: "/users",
  ACTIVITIES: "/activities",
  DETAILED_ACTIVITIES: "/detailed-activities",
  SUB_ACTIVITIES: "/activities/subactivities",
  USER_ACTIVITIES: "/user-activities",
  USER_ACTIVITY: "/user-activity",
  LEADERBOARD: "/leaderboard",
  BADGES: "/badges",
  USER_BADGES: "/user-badges",
  COMPANY_DETAILS: "/company-details",
  CHALLENGE_OPT_IN: "/challenge-opt-in",
  OPTED_CHALLENGES: "/opted-challenges",
  TOP_CONTRIBUTORS: "/top-contributors",
  ACTIVITY_FEED: "/activity-feed",
  MANAGERS: "/managers-and-admins",
  ASSIGN_MANAGER: "/assign-manager",
  USER_PROGRESS: "/userProgress",
  SELF_IMPROVEMENT: "/self_improvement",
  REFRESH_TOKEN: "/refresh",
  MODULES: "/modules",
  TENANTS: "/tenant",
  CUSTOMERS: "/users",
  CUSTOMER_CRUD: "/user",
  PROJECTS: "/projects",
  PROJECT_CRUD: "/project",
  MODULE_ANSWERS: "/answers",
  EXPORT_ANSWERS: "/export",
};

export const CONSTANT = {
  POSITION: "Software Engineer",
};

export const DEFAULT_MESSAGES = {
  NO_BADGE: "You don't have any badges yet",
  LOGIN_SUCCESSFUL: "Login in successfully",
  BADGE_ADDED: "Badge added successfully",
  BADGE_UPDATED: "Badge updated successfully",
  BADGE_DELETED: "Badge deleted successfully",
  BADGE_ASSIGNED: "Badge assigned to user successfully",
  USER_UPDATED: "User updated successfully",
  USER_DELETED: "User deleted successfully",
  ACTIVITY_ADDED: "Activity added successfully",
  ACTIVITY_SUBMITTED: "Activity Submitted successfully",
  ACTIVITY_UPDATED: "Activity updated successfully",
  ACTIVITY_DELETED: "Activity deleted successfully",
  OPT_IN: "Challenge Opted Successfully",
  OPT_OUT: "Challenge Opt-OUT Successfully",
  ASSIGN_MANAGER: "Manager Assigned Successfully",
  SELF_IMPROVEMENT: "Improvement Percentage Added Successfully",
  TENANT_ADDED: "Tenant added successfully.",
  TENANT_UPDATED: "Tenant updated successfully.",
  TENANT_DELETED: "Tenant deleted successfully.",
  CUSTOMER_ADDED: "Customer added successfully.",
  CUSTOMER_UPDATED: "Customer updated successfully.",
  CUSTOMER_DELETED: "Customer deleted successfully.",
  PROJECT_ADDED: "Project added successfully.",
  PROJECT_UPDATED: "Project updated successfully.",
  PROJECT_DELETED: "Project deleted successfully.",
  MODULE_ANSWERS_ADDED: "Module answers added successfully",
  MODULE_ANSWERS_EXPORTED: "Module answers exported successfully",
};

export const ERROR_STATUS = {
  UNAUTHORIZED: 401,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

export const ALERT_ICONS = {
  SUCCESS: "success",
  ERROR: "error",
  WARNING: "warning",
};

export const ROLE_OPTIONS = [
  { value: "Admin", label: "Admin" },
  { value: "User", label: "User" },
  { value: "Manager", label: "Manager" },
];

export const isActiveOptions = [
  { value: "true", label: "True" },
  { value: "false", label: "False" },
];

export const ADMIN_NAVIGATION_BAR = [
  { name: "Tenants", href: ROUTE_PATH.TENANTS },
  { name: "Customers", href: ROUTE_PATH.CUSTOMERS },
  { name: "Projects", href: ROUTE_PATH.PROJECTS },
];

export const USER_NAVIGATION_BAR = [
  { name: "Projects", href: ROUTE_PATH.PROJECTS },
];

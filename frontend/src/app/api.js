//src/app/api.js
import { API_ENDPOINT } from "../shared/constants";
import axiosInstance from "../utils/axiosInstance";
import SessionService from "../utils/SessionService";

export const refreshToken = (params) => {
  return axiosInstance.post(
    `${API_ENDPOINT.REFRESH_TOKEN}?refresh_token=${params}`
  );
};

export const login = (params) => {
  return axiosInstance.post(API_ENDPOINT.LOGIN, params, {
    withCredentials: true,
  });
};

export const selfImprovement = (params, id) => {
  return axiosInstance.post(`${API_ENDPOINT.SELF_IMPROVEMENT}/${id}`, params);
};

export const getAllManagers = () => {
  return axiosInstance.get(API_ENDPOINT.MANAGERS);
};

export const getSelfImprovement = (id) => {
  return axiosInstance.get(`${API_ENDPOINT.SELF_IMPROVEMENT}/${id}`);
};

export const assignManagerToUser = (params) => {
  return axiosInstance.post(`${API_ENDPOINT.ASSIGN_MANAGER}`, params);
};
export const getAllChallenges = () => {
  return axiosInstance.get(API_ENDPOINT.CHALLENGES);
};

export const getAllChallengesForUser = () => {
  const userId = SessionService.getUserId();
  return axiosInstance.get(`${API_ENDPOINT.CHALLENGES}/${userId}`);
};

export const getAllCompanyDetails = () => {
  return axiosInstance.get(API_ENDPOINT.COMPANY_DETAILS);
};

export const getAllUsers = () => {
  return axiosInstance.get(API_ENDPOINT.USERS);
};

export const getUserDetails = (id) => {
  return axiosInstance.get(`${API_ENDPOINT.USERS}/${id}`);
};

export const putUser = (params, id) => {
  return axiosInstance.put(`${API_ENDPOINT.USERS}/${id}`, params);
};

export const deleteUser = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.USERS}/${id}`);
};

export const getAllActivities = () => {
  return axiosInstance.get(API_ENDPOINT.ACTIVITIES);
};

export const postActivities = (params) => {
  return axiosInstance.post(`${API_ENDPOINT.ACTIVITIES}`, params);
};

export const putActivities = (params, id) => {
  return axiosInstance.put(`${API_ENDPOINT.ACTIVITIES}/${id}`, params);
};

export const putSubActivities = (params, id) => {
  return axiosInstance.put(`${API_ENDPOINT.ACTIVITIES}/${id}`, params);
};

export const deleteActivities = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.ACTIVITIES}/${id}`);
};

export const getAllSubActivities = () => {
  return axiosInstance.get(API_ENDPOINT.SUB_ACTIVITIES);
};

export const postSubActivities = (params) => {
  return axiosInstance.post(`${API_ENDPOINT.SUB_ACTIVITIES}`, params);
};

export const getAllDetailedActivities = () => {
  return axiosInstance.get(API_ENDPOINT.DETAILED_ACTIVITIES);
};

export const getAllUserActivities = (params) => {
  return axiosInstance.get(
    `${API_ENDPOINT.USER_ACTIVITIES}?page=${params?.page || "1"}&limit=${
      params?.limit || "99"
    }`
  );
};
export const getAllActivityFeeds = (param) => {
  return axiosInstance.get(
    `${API_ENDPOINT.ACTIVITY_FEED}?time_frame=${
      param?.timeFrame ? param.timeFrame : "all"
    }&limit=${param?.limit ? param?.limit : 99}&offset=${
      param?.offset ? param?.offset : 0
    }`
  );
};

export const postUserActivities = (params) => {
  return axiosInstance.post(`${API_ENDPOINT.USER_ACTIVITIES}`, params);
};

export const putUserActivities = (params, id) => {
  return axiosInstance.put(`${API_ENDPOINT.USER_ACTIVITY}/${id}`, params);
};

export const deleteUserActivities = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.USER_ACTIVITIES}/${id}`);
};

export const getAllBadges = () => {
  return axiosInstance.get(API_ENDPOINT.BADGES);
};

export const postBadges = (params) => {
  return axiosInstance.post(`${API_ENDPOINT.BADGES}`, params);
};

export const putBadges = (params, id) => {
  return axiosInstance.put(`${API_ENDPOINT.BADGES}/${id}`, params);
};

export const deleteBadges = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.BADGES}/${id}`);
};

export const getAllUserBadges = () => {
  return axiosInstance.get(API_ENDPOINT.USER_BADGES);
};

export const postUserBadges = (params) => {
  return axiosInstance.post(`${API_ENDPOINT.USER_BADGES}`, params);
};

export const putUserBadges = ({ params, id }) => {
  return axiosInstance.put(`${API_ENDPOINT.USER_BADGES}/${id}`, params);
};

export const deleteUserBadges = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.USER_BADGES}/${id}`);
};

export const getLeaderboard = () => {
  return axiosInstance.get(API_ENDPOINT.LEADERBOARD);
};

export const postChallengeOptIn = (params) => {
  return axiosInstance.post(API_ENDPOINT.CHALLENGE_OPT_IN, params);
};

export const putChallengeOptIn = (params, id) => {
  return axiosInstance.put(`${API_ENDPOINT.CHALLENGE_OPT_IN}/${id}`, params);
};
export const getAllOptInChallenges = () => {
  return axiosInstance.get(API_ENDPOINT.OPTED_CHALLENGES);
};

export const getTopContributors = (param) => {
  return axiosInstance.get(
    `${API_ENDPOINT.TOP_CONTRIBUTORS}?time_frame=${param}&limit=3`
  );
};

export const getUserProgress = (param, id) => {
  return axiosInstance.get(
    `${API_ENDPOINT.USER_PROGRESS}/${id}?time_filter=${
      param?.timeFilter ? param.timeFilter : "1_year"
    }`
  );
};

export const getModules = (id) => {
  return axiosInstance.get(`${API_ENDPOINT.MODULES}?project_id=${id}`);
};

export const getTenants = () => {
  return axiosInstance.get(API_ENDPOINT.TENANTS);
};

export const addTenant = (params) => {
  return axiosInstance.post(API_ENDPOINT.TENANTS, params);
};

export const updateTenant = (params) => {
  return axiosInstance.put(`${API_ENDPOINT.TENANTS}/${params.id}`, params.data);
};

export const deleteTenant = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.TENANTS}/${id}`);
};

export const getCustomers = () => {
  return axiosInstance.get(API_ENDPOINT.CUSTOMERS);
};

export const addCustomer = (params) => {
  console.log(params);
  return axiosInstance.post(API_ENDPOINT.CUSTOMER_CRUD, params);
};

export const updateCustomer = (params) => {
  console.log(params);
  return axiosInstance.put(
    `${API_ENDPOINT.CUSTOMER_CRUD}/${params.id}`,
    params.data
  );
};

export const deleteCustomer = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.CUSTOMER_CRUD}/${id}`);
};

export const getProjects = (customerId) => {
  return axiosInstance.get(`${API_ENDPOINT.PROJECTS}?user_id=${customerId}`);
};

export const addProject = (params) => {
  return axiosInstance.post(API_ENDPOINT.PROJECT_CRUD, params);
};

export const updateProject = (params) => {
  return axiosInstance.put(
    `${API_ENDPOINT.PROJECT_CRUD}/${params.id}`,
    params.data
  );
};

export const deleteProject = ({ id }) => {
  return axiosInstance.delete(`${API_ENDPOINT.PROJECT_CRUD}/${id}`);
};

export const addAnswers = (params, id) => {
  return axiosInstance.post(
    `${API_ENDPOINT.MODULE_ANSWERS}?project_id=${id}`,
    params
  );
};

export const getProjectModuleAnswers = (customerId) => {
  return axiosInstance.get(`/user/${customerId}${API_ENDPOINT.MODULE_ANSWERS}`);
};

export const getModulesByProject = (projectId, moduleId) => {
  return axiosInstance.get(
    `${API_ENDPOINT.MODULES}?project_id=${projectId}&module_id=${moduleId}`
  );
};

export const exportProjectAnswers = (projectId) => {
  return axiosInstance.get(
    `${API_ENDPOINT.EXPORT_ANSWERS}${API_ENDPOINT.MODULE_ANSWERS}?project_id=${projectId}`,
    { responseType: "blob" }
  );
};

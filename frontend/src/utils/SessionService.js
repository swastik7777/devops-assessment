import { APP_LOCAL_STORAGE } from "../shared/constants";
class SessionService {
  static setUserData(userData) {
    localStorage.setItem(APP_LOCAL_STORAGE.user, JSON.stringify(userData));
  }
  static getUserData() {
    const userData = localStorage.getItem(APP_LOCAL_STORAGE.user);
    return userData ? JSON.parse(userData) : null;
  }

  static setTenantId(id) {
    localStorage.setItem(APP_LOCAL_STORAGE.tenant_id, JSON.stringify(id));
  }

  static getTenantId() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.tenant_id));
  }

  static setSSOId(id) {
    localStorage.setItem(APP_LOCAL_STORAGE.sso_id, JSON.stringify(id));
  }

  static getSSOId() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.sso_id));
  }

  static setToken(token) {
    localStorage.setItem(APP_LOCAL_STORAGE.token, JSON.stringify(token));
  }

  static setRefreshToken(refresh_token) {
    localStorage.setItem(
      APP_LOCAL_STORAGE.refresh_token,
      JSON.stringify(refresh_token)
    );
  }

  static setUserId(id) {
    localStorage.setItem(APP_LOCAL_STORAGE.user_id, JSON.stringify(id));
  }

  static getUserId() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.user_id));
  }

  static setProfilePicture(id) {
    localStorage.setItem(APP_LOCAL_STORAGE.profile_picture, JSON.stringify(id));
  }

  static getProfilePicture() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.profile_picture));
  }

  static getToken() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.token));
  }

  static getRefreshToken() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.refresh_token));
  }

  static setPermission(permissions) {
    localStorage.setItem(
      APP_LOCAL_STORAGE.permissions,
      window.btoa(permissions)
    );
  }

  static getPermission() {
    const permission = localStorage.getItem(APP_LOCAL_STORAGE.permissions);
    const permissions = permission ? window.atob(permission) : null;
    return permissions;
  }

  static setLogin(login) {
    localStorage.setItem(APP_LOCAL_STORAGE.login, login);
  }

  static getLogin() {
    return JSON.parse(localStorage.getItem(APP_LOCAL_STORAGE.login));
  }

  static clearStorage() {
    localStorage.clear();
  }
}
export default SessionService;

import React, { createContext, useContext, useState, useEffect } from "react";
import { PublicClientApplication } from "@azure/msal-browser";
import SessionService from "./utils/SessionService";
import { jwtDecode } from "jwt-decode";

import { useNavigate } from "react-router-dom";
import {
  AUTHORITY,
  CLIENT_ID,
  CONSTANT,
  REDIRECT_URL,
  ROUTE_PATH,
  USER_ROLE,
} from "./shared/constants";
import { useDispatch } from "react-redux";
import { loginUser } from "./app/slices/loginSlice";
import { compareStrings } from "./utils/functions";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const msalConfig = {
  auth: {
    clientId: CLIENT_ID,
    authority: AUTHORITY,
    redirectUri: REDIRECT_URL,
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
};

export const msalInstance = new PublicClientApplication(msalConfig);

export const AuthProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  useEffect(() => {
    const ssoId = SessionService.setSSOId();
    if (ssoId && !isTokenValid(ssoId)) {
      handleLogout();
    }
  }, []);

  const isTokenValid = (ssoId) => {
    try {
      const decoded = jwtDecode(ssoId);
      const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
      return decoded.exp > currentTime; // Check if ssoId is still valid
    } catch (error) {
      console.error("Error decoding ssoId:", error);
      return false; // Treat as invalid if decoding fails
    }
  };
  const setAutoLogout = (ssoId) => {
    try {
      const decoded = jwtDecode(ssoId);
      // Check if 'exp' exists and is a valid number
      if (!decoded.exp || isNaN(decoded.exp)) {
        console.warn(
          "Token is invalid or expiration time is missing, logging out..."
        );
        handleLogout();
        return; // Exit the function after logging out
      }

      const expirationTime = decoded.exp * 1000; // Convert to milliseconds
      const timeUntilExpiration = expirationTime - Date.now();

      // Set a timeout to logout the user when the ssoId expires
      setTimeout(() => {
        console.warn("Token expired, logging out...");
        handleLogout();
      }, timeUntilExpiration);
    } catch (error) {
      console.error("Error decoding ssoId:", error);
      handleLogout(); // If decoding fails, log out the user
    }
  };

  const handleLogin = async () => {
    try {
      const response = await msalInstance.loginPopup({
        scopes: ["openid", "profile", "User.Read"],
      });

      const ssoId = response?.accessToken;
      SessionService.setSSOId(ssoId);

      setAccount(response.account);
      const decoded = jwtDecode(ssoId);
      const user = await dispatch(
        loginUser({
          name: response?.account?.name,
          username: response?.account?.username,
          sso_id: decoded.oid,
        })
      );

      if (isTokenValid(ssoId)) {
        setAutoLogout(ssoId); // Set automatic logout based on ssoId expiry
      }
      if (user?.payload?.first_login) {
        navigate(ROUTE_PATH.SET_MANAGER);
      } else {
        compareStrings(user?.payload?.role, USER_ROLE.ADMIN) ||
        compareStrings(user?.payload?.role, USER_ROLE.MANAGER)
          ? navigate(ROUTE_PATH.ADMIN_DASHBOARD)
          : navigate(ROUTE_PATH.DASHBOARD);
      }
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => {
    msalInstance.logoutPopup();
    SessionService.clearStorage();
    setAccount(null);
    navigate(ROUTE_PATH.LOGIN);
  };

  return (
    <AuthContext.Provider
      value={{
        account,
        login: handleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

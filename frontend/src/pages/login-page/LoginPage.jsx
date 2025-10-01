import React, { useEffect } from "react";
import { useAuth } from "../../AuthContext";
import SessionService from "../../utils/SessionService";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATH, USER_ROLE } from "../../shared/constants";
import { compareStrings } from "../../utils/functions";
import { UserLoginSchema } from "../../shared/schemas";
import { useFormik } from "formik";
import InputContainer from "../../components/form-fields/InputContainer";
import { loginUser } from "../../app/slices/loginSlice";
import { useDispatch } from "react-redux";

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userData = SessionService.getUserData();

  // useFormik hook with validation and initial values
  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    validationSchema: UserLoginSchema,
    onSubmit: async (values) => {
      const user = await dispatch(
        loginUser({
          password: values?.password,
          email: values?.username,
        })
      );
      if (user?.paylod?.access_token !== "") {
        switch (user?.payload?.data?.role) {
          case USER_ROLE.ADMIN:
            navigate(ROUTE_PATH.TENANTS);
            break;
          case USER_ROLE.USER:
            navigate(ROUTE_PATH.PROJECTS);
        }
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#1a1f2b] flex flex-col">
      {/* Header */}
      <header className="bg-[#1a1f2b] p-4 border-b border-gray-800">
        <div className="container mx-auto flex items-center">
          <div className="flex items-center gap-0.5">
            {/* <span className="text-white text-2xl font-bold">RiseTogether</span>
            <svg
              className="w-4 h-4 ml-1 text-green-500"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z" />
            </svg> */}
            {/* Update image path for logo */}
            {/* <img src="/logo.png" className="h-8 pr-1" /> */}
            <span className="text-2xl flex font-bold text-white">
              <p className="mr-2">DevOps</p> <p>Assessment</p>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <form onSubmit={formik.handleSubmit} className="space-y-6">
        <div className="flex-1 flex items-center justify-center align-center p-6 h-[calc(100vh-7rem)]">
          <div className="w-full max-w-md">
            <div className="bg-[#1e2430] rounded-lg shadow-xl p-8">
              <h1 className="text-2xl font-semibold text-white mb-6 text-center">
                Welcome to Devops Assessment
              </h1>

              <InputContainer
                label="Username"
                name="username"
                value={formik.values.username}
                inputContainerClass="mb-4"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter username"
                required={true}
                error={formik.touched.username && formik.errors.username}
              />

              <InputContainer
                label="Password"
                name="password"
                value={formik.values.password}
                inputContainerClass="mb-8"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter password"
                error={formik.touched.password && formik.errors.password}
              />
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center space-x-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-[#1e2430]"
              >
                <span>Sign in</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Footer */}
      <footer className="bg-[#1a1f2b] border-t border-gray-800 p-4 absolute bottom-0 w-full">
        <div className="container mx-auto text-center text-sm text-gray-500">
          © 2025 DevOps Assessment. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;

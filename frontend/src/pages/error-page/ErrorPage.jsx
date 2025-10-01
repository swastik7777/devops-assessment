import React from "react";
// import { useRouteError } from "react-router-dom";

const ErrorPage = () => {
  // const error = useRouteError();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 text-center p-6">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full sm:w-96">
        <h1 className="text-6xl font-extrabold text-indigo-600">404</h1>
        <h2 className="text-2xl text-gray-700 mt-4">Oops! Page Not Found</h2>
        <p className="mt-2 text-gray-500">
          Sorry, we couldn't find the page you.
        </p>
        <p className="mt-4 text-sm text-gray-400">
          {/* <i>{error?.statusText || error?.message}</i> */}
        </p>
        <div className="mt-6">
          <a
            href="/"
            className="text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-full font-semibold transition duration-200 ease-in-out"
          >
            Go Back to Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;

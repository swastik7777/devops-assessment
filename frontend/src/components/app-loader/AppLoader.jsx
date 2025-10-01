import React from "react";
import { useSelector } from "react-redux";

const AppLoader = () => {
  const isLoading = useSelector((state) => state.loader.isLoading);

  return (
    <>
      {isLoading && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 w-full h-full flex justify-center items-center z-50 bg-black bg-opacity-50 pointer-events-auto backdrop-blur-md"
        >
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white"></div>
        </div>
      )}

      <div
        className={`${
          isLoading ? "pointer-events-none" : "pointer-events-auto"
        }`}
      ></div>
    </>
  );
};

export default AppLoader;

import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectDrawerIsOpen, closeDrawer } from "../../app/slices/drawerSlice";
import { IoCloseSharp } from "react-icons/io5";

const Drawer = ({ children, onClose }) => {
  const isOpen = useSelector(selectDrawerIsOpen);
  const dispatch = useDispatch();

  // Disable body scroll when the drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"; // Prevent scrolling on the body
    } else {
      document.body.style.overflow = "auto"; // Re-enable scrolling when the drawer is closed
    }

    // Clean up the effect on unmount or when drawer is closed
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-[#00000038] backdrop-blur-sm z-40" />
      )}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-4/12 bg-[#1a1f2a] shadow-lg transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-4 flex justify-end">
          <IoCloseSharp
            size={24}
            className="text-gray-400 cursor-pointer hover:text-white transition-colors"
            onClick={() => {
              onClose ? onClose() : dispatch(closeDrawer());
            }}
          />
        </div>
        <div className="px-4 overflow-y-auto h-[calc(100%-4rem)]">
          {children}
        </div>
      </div>
    </>
  );
};

export default Drawer;

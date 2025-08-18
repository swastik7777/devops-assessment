import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BASE_URL,
  CONSTANT,
  ROUTE_PATH,
  ADMIN_NAVIGATION_BAR,
  USER_NAVIGATION_BAR,
  USER_ROLE,
} from "../../shared/constants";
import { BsBell } from "react-icons/bs";
import { MdMenu } from "react-icons/md"; // For the mobile menu icon
import { IoMdArrowDropup } from "react-icons/io";
import SessionService from "../../utils/SessionService";
import { useDispatch } from "react-redux";
import {
  closeDrawer,
  closeHeaderDrawer,
  openDrawer,
  openHeaderDrawer,
} from "../../app/slices/drawerSlice";
import Drawer from "../drawer/Drawer";

const AdminNavbarComponent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // Profile dropdown
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Mobile menu toggle
  const dropdownRef = useRef(null); // Reference for the dropdown
  const userData = SessionService.getUserData();
  const profilePicture = SessionService.getProfilePicture();
  const isActive = (path) => {
    return location.pathname === path;
  };
  const [navigationBar, setNavigationBar] = useState([]);

  const handleLogout = () => {
    SessionService.clearStorage();
    navigate(ROUTE_PATH.LOGIN);
  };

  const getInitials = (name) => {
    return name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Close the dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (userData) {
      switch (userData.role) {
        case USER_ROLE.ADMIN:
          setNavigationBar(ADMIN_NAVIGATION_BAR);
          break;
        case USER_ROLE.USER:
          setNavigationBar(USER_NAVIGATION_BAR);
      }
    }
  }, [userData]);

  return (
    <div className="flex flex-col bg-[#222A38]">
      {/* Top Navigation Bar */}
      <div className="mx-6 flex items-center justify-between px-6 py-3">
        {/* Logo */}

        <div className="flex items-center gap-0.5">
          {/* <img src="/logo.png" className="h-8 pr-1" /> */}
          <span className="text-2xl font-bold flex text-white">
            <p className="mr-2">DevOps</p> <p>Assessment</p>
          </span>
        </div>
        {/* Mobile Menu Icon */}
        <div className="lg:hidden">
          <MdMenu
            className="text-2xl text-gray-400 hover:text-gray-200 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />
        </div>

        {/* Right Section (Desktop Only) */}
        <div className="hidden lg:flex items-center gap-4">
          {/* Notification Bell */}
          <div
            className="relative cursor-pointer"
            onClick={() => {
              dispatch(openDrawer());
              dispatch(openHeaderDrawer());
            }}
          >
            <BsBell className="text-2xl text-gray-400 hover:text-gray-200" />
          </div>

          {/* Profile Section */}
          <div className="relative flex items-center gap-3" ref={dropdownRef}>
            <div className="text-right mr-3">
              <div className="text-sm font-medium text-gray-200">
                {userData?.first_name}
              </div>
            </div>

            <div>
              {profilePicture ? (
                <img
                  src={`${BASE_URL}/files/${profilePicture}`}
                  alt="Profile"
                  className="h-8 w-8 object-cover rounded-full cursor-pointer"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                />
              ) : (
                <div
                  className="h-8 w-8 flex items-center justify-center rounded-full bg-gray-500 text-white text-sm font-medium cursor-pointer"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  {getInitials(userData?.name || "U")}
                </div>
              )}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#151D2B] rounded-md shadow-lg py-1 z-10">
                  <div
                    className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 rounded-md"
                    onClick={() => navigate(ROUTE_PATH.PROFILE)}
                  >
                    Profile
                  </div>
                  <div
                    className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 rounded-md"
                    onClick={handleLogout}
                  >
                    Logout
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#151D2B] border-t border-gray-800">
          {/* Mobile menu content */}
          <div
            className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 cursor-pointer"
            onClick={() => {
              dispatch(openDrawer());
              dispatch(openHeaderDrawer());
              setIsMobileMenuOpen(false);
            }}
          >
            Notifications
          </div>
          <div
            className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 cursor-pointer"
            onClick={() => {
              setIsDropdownOpen(false);
              navigate(ROUTE_PATH.PROFILE);
              setIsMobileMenuOpen(false);
            }}
          >
            Profile
          </div>
          <div
            className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 cursor-pointer"
            onClick={() => {
              setIsDropdownOpen(false);
              handleLogout();
              setIsMobileMenuOpen(false);
            }}
          >
            Logout
          </div>
          <div className="border-t border-gray-800 mt-2"></div>
          {[
            { name: "Dashboard", href: ROUTE_PATH.ADMIN_DASHBOARD },
            { name: "Submissions", href: ROUTE_PATH.REQUESTS },
            { name: "Challenges", href: ROUTE_PATH.ACCEPTED_CHALLENGES },
            { name: "Activity List", href: ROUTE_PATH.ACTIVITY },
            { name: "Badges", href: ROUTE_PATH.BADGES },
            { name: "Users", href: ROUTE_PATH.USERS },
          ].map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`block px-4 py-2 text-sm font-medium ${
                isActive(item.href)
                  ? "text-white bg-green-500"
                  : "text-gray-500 hover:text-gray-200 hover:bg-gray-700"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
        </div>
      )}

      {/* Desktop Navigation Links */}
      <nav className="hidden lg:flex border-b border-gray-800 bg-[#151D2B]">
        <div className="flex px-6">
          {navigationBar.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`relative px-4 py-3 text-sm font-medium ${
                isActive(item.href)
                  ? "text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-green-500"
                  : "text-gray-500 hover:text-gray-200"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default AdminNavbarComponent;

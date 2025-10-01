import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BASE_URL, CONSTANT, ROUTE_PATH } from "../../shared/constants";
import { BsBell } from "react-icons/bs";
import SessionService from "../../utils/SessionService";
import { useDispatch } from "react-redux";
import {
  closeDrawer,
  closeHeaderDrawer,
  openDrawer,
  openHeaderDrawer,
} from "../../app/slices/drawerSlice";
import Drawer from "../drawer/Drawer";

const NavbarComponent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const userData = SessionService.getUserData();
  const profilePicture = SessionService.getProfilePicture();

  const dropdownRef = useRef(null);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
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

  return (
    <div className="flex flex-col bg-[#222A38]">
      {/* Top Navigation Bar */}
      <div className="mx-6 flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-0.5">
          <img src="/logo.png" className="h-8 pr-1" />
          <span className="text-2xl font-bold text-white">
            Up<b>Skillo</b>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div
            className="relative"
            onClick={() => {
              dispatch(openDrawer());
              dispatch(openHeaderDrawer());
            }}
          >
            <BsBell className="text-2xl text-gray-400 hover:text-gray-200" />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="text-right mr-3">
                <div className="text-sm font-medium text-gray-200">
                  {userData?.name}
                </div>
                {/* <div className="text-xs text-gray-300">
                  {userData?.position ? userData.position : CONSTANT.POSITION}
                </div> */}
              </div>

              <div className="relative" ref={dropdownRef}>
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
                      onClick={() => {
                        navigate(ROUTE_PATH.PROFILE);
                        setIsDropdownOpen(false);
                      }}
                      className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 rounded-md"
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
      </div>

      {/* Navigation Links */}
      <nav className="border-b border-gray-800 bg-[#151D2B]">
        <div className="flex px-6">
          {[
            {
              name: "Dashboard",
              href: ROUTE_PATH.DASHBOARD,
              current: isActive(ROUTE_PATH.DASHBOARD),
            },
            {
              name: "Overview",
              href: ROUTE_PATH.OVERALL,
              current: isActive(ROUTE_PATH.OVERALL),
            },
            {
              name: "Challenges",
              href: ROUTE_PATH.CHALLENGES,
              current: isActive(ROUTE_PATH.CHALLENGES),
            },
          ].map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`relative px-4 py-3 text-sm font-medium ${
                item.current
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

export default NavbarComponent;

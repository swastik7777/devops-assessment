import React, { useState, useEffect } from "react";
import { IoMdCamera } from "react-icons/io";

const ProfilePicture = ({ profilePicture, onUpload, error }) => {
  const [preview, setPreview] = useState(profilePicture);

  useEffect(() => {
    if (profilePicture instanceof File) {
      setPreview(URL.createObjectURL(profilePicture));
    } else if (typeof profilePicture === "string") {
      setPreview(profilePicture);
    } else {
      setPreview(null);
    }
  }, [profilePicture]);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const fileURL = URL.createObjectURL(file);
      setPreview(fileURL);
      onUpload(file);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative w-32 h-32 group">
        {preview ? (
          <img
            src={preview}
            alt="Profile"
            className="w-32 h-32 rounded-full object-cover border-2 border-gray-700 group-hover:opacity-75 transition-opacity"
          />
        ) : (
          <div className="w-32 h-32 rounded-full bg-gray-800 flex items-center justify-center border-2 border-gray-700">
            <span className="text-gray-400">No Image</span>
          </div>
        )}
        <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
          <IoMdCamera className="text-white" size={20} />
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </label>
      </div>
      {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
    </div>
  );
};

export default ProfilePicture;

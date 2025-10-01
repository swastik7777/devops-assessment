import { IoMdCloudUpload } from "react-icons/io";

const FileSelectContainer = ({
  label,
  resourceType,
  setResourceType,
  resourceValue,
  onChange,
  error,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="block text-lg font-medium text-white">{label}</label>
        <div className="flex items-center gap-2">
          <span className="text-gray-400">File</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={resourceType === "files"}
              onChange={() =>
                setResourceType(resourceType === "files" ? "links" : "files")
              }
            />
            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
      <div className="relative">
        <input
          type={resourceType === "files" ? "file" : "url"}
          value={resourceType === "links" ? resourceValue : undefined}
          onChange={onChange}
          className={`w-full p-3 bg-[#1F2937] text-white border ${
            error ? "border-red-500" : "border-gray-700"
          } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700`}
          placeholder={
            resourceType === "links"
              ? "Resources links like Blog/Sessions/Webinars/ code review/ git repo etc."
              : undefined
          }
        />
        {resourceType === "files" && (
          <IoMdCloudUpload
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={24}
          />
        )}
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      </div>
    </div>
  );
};

export default FileSelectContainer;

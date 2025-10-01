import Select from "react-select";
import { IoMdArrowDropdown } from "react-icons/io";

const DropdownContainer = ({
  label,
  options,
  value,
  onChange,
  name,
  required,
  error,
  className,
  defaultValue,
}) => {
  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: "#1F2937",
      borderColor: state.isFocused ? "#3B82F6" : "#374151",
      boxShadow: state.isFocused ? "0 0 0 2px rgba(59, 130, 246, 0.5)" : "none",
      "&:hover": {
        borderColor: "#3B82F6",
      },
      borderRadius: "0.5rem",
      padding: "0.25rem",
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: "#1F2937",
      border: "1px solid #374151",
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? "#3B82F6"
        : state.isFocused
        ? "#374151"
        : "#1F2937",
      color: "white",
      "&:active": {
        backgroundColor: "#2563EB",
      },
    }),
    singleValue: (provided) => ({
      ...provided,
      color: "white",
    }),
    input: (provided) => ({
      ...provided,
      color: "white",
    }),
    placeholder: (provided) => ({
      ...provided,
      color: "#9CA3AF",
    }),
    dropdownIndicator: (provided) => ({
      ...provided,
      color: "#9CA3AF",
    }),
  };

  return (
    <div>
      <label htmlFor={name} className="block text-lg font-medium text-white">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <Select
        defaultValue={defaultValue}
        options={options}
        isClearable
        onChange={onChange}
        className={className}
        value={value ? options.find((option) => option.value === value) : null}
        name={name}
        styles={customStyles}
        components={{
          DropdownIndicator: () => (
            <IoMdArrowDropdown className="text-gray-400 mr-2" size={20} />
          ),
        }}
      />
      {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
    </div>
  );
};

export default DropdownContainer;

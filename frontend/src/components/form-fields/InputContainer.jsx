const InputContainer = ({
  label,
  value,
  onChange,
  name,
  placeholder,
  disabled,
  type = "text",
  onBlur,
  required,
  error,
  inputContainerClass,
  className,
}) => {
  const handleWheel = (e) => {
    e.target.blur();
  };
  return (
    <div className={`space-y-2 ${inputContainerClass}`}>
      <label htmlFor={name} className="block text-lg font-medium text-white">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={`p-3 bg-[#1F2937] w-full text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 ${className}`}
        placeholder={placeholder}
        disabled={disabled}
        onBlur={onBlur}
        onWheel={handleWheel}
        onKeyDown={(e) => {
          if (e.key === "+") {
            e.preventDefault();
          }
        }}
      />
      {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
    </div>
  );
};

export default InputContainer;

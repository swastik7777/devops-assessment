const TextareaContainer = ({
  label,
  value,
  onChange,
  name,
  placeholder,
  required = false,
  error,
}) => {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-lg font-medium text-white">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full h-40 p-3 bg-[#1F2937] text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 resize-none"
        placeholder={placeholder}
      />
      {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
    </div>
  );
};

export default TextareaContainer;

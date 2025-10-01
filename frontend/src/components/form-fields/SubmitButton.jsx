const SubmitButton = ({
  className,
  text = "Submit",
  type = "submit",
  handleClick,
}) => {
  return (
    <button
      type={type}
      onClick={handleClick}
      className={`${className} px-4 py-2 bg-[#2A3140] text-gray-300 text-center rounded-md hover:bg-[#323845] transition duration-200`}
    >
      {text}
    </button>
  );
};

export default SubmitButton;

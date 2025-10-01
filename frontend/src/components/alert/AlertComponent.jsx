import { IoCheckmarkCircle, IoCloseCircle } from "react-icons/io5";
import { createRoot } from "react-dom/client";

// showAlert function to display the alert
export const showAlert = ({ message, success, duration = 3000 }) => {
  // Create a new div element to render the alert
  const alertRoot = document.createElement("div");
  document.body.appendChild(alertRoot);

  // Create a root for the alert
  const root = createRoot(alertRoot);

  // Render the alert
  root.render(
    <AlertComponent
      message={message}
      success={success}
      duration={duration}
      onClose={() => {
        root.unmount();
        alertRoot.remove();
      }}
    />
  );
};

// AlertComponent as an arrow function
const AlertComponent = ({ message, success, duration, onClose }) => {
  setTimeout(onClose, duration);

  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg
        ${success ? "bg-[#333333] text-white" : "bg-red-100 text-red-700"}
        shadow-lg transition-all duration-300 ease-in-out`}
    >
      {success ? (
        <IoCheckmarkCircle className="w-5 h-5 flex-shrink-0" />
      ) : (
        <IoCloseCircle className="w-5 h-5 flex-shrink-0" />
      )}
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
};

export default AlertComponent;

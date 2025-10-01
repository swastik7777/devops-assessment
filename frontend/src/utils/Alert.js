import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const Alert = (title, icon) => {
  Swal.fire({
    position: "top",
    customClass: {
      container: "bg-gray-800 text-white",
      title: "text-lg font-semibold text-gray-200",
      icon: "text-green-400", // Customize icon color
    },
    icon: icon,
    width: 400,
    title: title,
    showConfirmButton: false,
    timer: 2000,
    toast: true,
    background: "#1e293b", // Match dark theme background
  });
};
export default Alert;

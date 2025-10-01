export function convertToLowerCase(str) {
  if (typeof str !== "string") {
    console.warn("One or both inputs are not valid strings.");
    return false;
  }
  return str.toLowerCase();
}

export function compareStrings(str1, str2) {
  if (typeof str1 !== "string" || typeof str2 !== "string") {
    console.warn("One or both inputs are not valid strings.");
    return false;
  }
  return str1.toLowerCase() === str2.toLowerCase();
}

export const removeNull = (data) => {
  const newData = data?.map((item) => {
    // Create a new object with updated values
    const updatedItem = {};

    for (let key in item) {
      const value = item[key];

      // Handle null values
      if (value === null) {
        updatedItem[key] = "---"; // Replace null with "---"
      }
      // Handle boolean values
      else if (typeof value === "boolean") {
        updatedItem[key] = value ? "True" : "False"; // Convert boolean to string
      }
      // Handle empty strings
      else if (value === "") {
        updatedItem[key] = "---"; // Replace empty string with "---"
      }
      // Handle undefined values
      else if (typeof value === "undefined") {
        updatedItem[key] = "---"; // Replace undefined with "---"
      }
      // Handle NaN
      else if (Number.isNaN(value)) {
        updatedItem[key] = "---"; // Replace NaN with "---"
      }
      // Handle Date objects (keeping them in string format or custom formatting)
      else if (value instanceof Date) {
        updatedItem[key] = value.toISOString(); // Convert Date to ISO string
      }
      // Handle arrays (keep them as they are)
      else if (Array.isArray(value)) {
        updatedItem[key] = value; // Preserve the array as is
      }
      // Handle numbers and other types
      else {
        updatedItem[key] = value; // Keep other values as they are
      }
    }

    return updatedItem;
  });

  return newData;
};

export function makeURLCorrect(str) {
  return str.split(" ").join("%20");
}

export const getInitials = (name) => {
  if (!name || typeof name !== "string") {
    return "";
  }

  return name
    .split(" ") // Split the string by spaces
    .filter((n) => n.length > 0) // Remove empty strings (in case of multiple spaces)
    .map((n) => n[0].toUpperCase()) // Take the first letter of each part and convert it to uppercase
    .join(""); // Join the initials together
};

export function formatDate(date) {
  // Handle different input types
  let dateObj;

  try {
    // If it's already a Date object
    if (date instanceof Date) {
      dateObj = date;
    }
    // If it's a timestamp number
    else if (typeof date === "number") {
      dateObj = new Date(date);
    }
    // If it's a string
    else {
      dateObj = new Date(date);
    }

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      throw new Error("Invalid date");
    }

    // Array of month names
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // Get date components
    const day = dateObj.getDate().toString().padStart(2, "0");
    const month = months[dateObj.getMonth()];
    const year = dateObj.getFullYear();

    // Get time components
    const hours = dateObj.getHours().toString().padStart(2, "0");
    const minutes = dateObj.getMinutes().toString().padStart(2, "0");

    // Compare with current date to decide if we show time
    const now = new Date();
    const isPast = dateObj < now;

    // Return formatted string
    if (isPast) {
      return `${day} ${month} ${year} ${hours}:${minutes}`;
    } else {
      return `${day} ${month} ${year}`;
    }
  } catch (error) {
    throw new Error("Invalid date format provided");
  }
}

export const sum = (arr) => {
  return arr.reduce((acc, item) => acc + item, 0);
};

export const getElementHeight = (id) => {
  const element = document.getElementById(id);
  return element ? element.getBoundingClientRect().height : null;
};

export function capitalizeFirstLetter(stringValue) {
  if (typeof stringValue !== "string" || stringValue.length === 0) {
    return "";
  }
  if (stringValue.length <= 1) {
    return stringValue.charAt(0).toUpperCase();
  } else {
    return (
      stringValue.charAt(0).toUpperCase() + stringValue.slice(1).toLowerCase()
    );
  }
}

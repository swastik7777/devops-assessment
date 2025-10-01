import React, { useState } from "react";

const TruncateText = ({ text, limit }) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const shouldTruncate = text.length > limit;
  const truncatedText = shouldTruncate ? text.slice(0, limit) + "..." : text;

  return (
    <div className="relative inline-block">
      <span
        className="cursor-pointer"
        onMouseEnter={() => setIsTooltipVisible(true)}
        onMouseLeave={() => setIsTooltipVisible(false)}
      >
        {truncatedText}
      </span>

      {/* Tooltip */}
      {isTooltipVisible && shouldTruncate && (
        <div className="absolute z-10 bg-gray-900 text-white text-sm px-3 py-2 rounded-md shadow-lg -top-10 left-0 min-w-max">
          {text}
          {/* Tooltip arrow */}
          <div className="absolute -bottom-1 left-4 w-2 h-2 bg-gray-800 rotate-45" />
        </div>
      )}
    </div>
  );
};

export default TruncateText;

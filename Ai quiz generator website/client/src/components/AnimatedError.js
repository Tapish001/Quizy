import React, { useEffect, useState } from "react";

const AnimatedError = ({ show, message, type = "error" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [animation, setAnimation] = useState("");

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setAnimation("animate-shake");

      // Remove shake animation after it completes
      const timer = setTimeout(() => {
        setAnimation("animate-pulse");
      }, 500);

      return () => clearTimeout(timer);
    } else {
      setAnimation("animate-fade-out");
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [show]);

  if (!isVisible) return null;

  const getTypeStyles = () => {
    switch (type) {
      case "warning":
        return "bg-yellow-100 border-yellow-500 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-200";
      case "critical":
        return "bg-red-100 border-red-500 text-red-700 dark:bg-red-900/70 dark:text-red-100";
      case "error":
      default:
        return "bg-red-50 border-red-400 text-red-700 dark:bg-red-900/50 dark:text-red-200";
    }
  };

  return (
    <div
      className={`rounded-md border-l-4 p-4 my-3 ${getTypeStyles()} ${animation} transition-all duration-300`}
    >
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm font-medium">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default AnimatedError;

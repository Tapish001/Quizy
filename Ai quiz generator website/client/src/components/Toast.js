import React, { useEffect } from "react";

function Toast({ message, type = "success", onClose, duration = 3000 }) {
  useEffect(() => {
    // Create a timer to auto-dismiss the toast
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);

    // Log when the toast appears and disappears
    console.log("Toast appeared:", message);

    // Clear the timer on component unmount
    return () => {
      console.log("Toast disappearing:", message);
      clearTimeout(timer);
    };
  }, [duration, onClose, message]);

  const bgColor = type === "success" ? "bg-green-500" : "bg-red-500";

  return (
    <div className="toast-container fade-in-down" style={{ zIndex: 9999 }}>
      <div
        className={`${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center`}
        style={{ opacity: 1 }}
      >
        <span className="mr-2">
          {type === "success" ? (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
}

export default Toast;

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AnimatedError from "./AnimatedError";

const LoginMonitor = ({ error, attempts, onReset }) => {
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    // Show warning when there are multiple failed attempts
    if (attempts >= 2) {
      setShowWarning(true);
    }
  }, [attempts]);

  // Reset warning state
  const handleReset = () => {
    setShowWarning(false);
    if (onReset) onReset();
  };

  if (!error) return null;

  const getErrorType = () => {
    if (attempts >= 3) return "critical";
    if (attempts >= 2) return "warning";
    return "error";
  };

  return (
    <div className="space-y-2">
      <AnimatedError show={!!error} message={error} type={getErrorType()} />

      {showWarning && (
        <div className="rounded-md bg-red-100 dark:bg-red-900/70 p-3">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3 flex-grow">
              <p className="text-sm font-medium text-red-800 dark:text-red-100">
                <strong>Warning:</strong> Multiple login failures detected!
              </p>
              {attempts >= 3 && (
                <p className="mt-1 text-xs text-red-700 dark:text-red-300">
                  For security reasons, please verify your credentials
                  carefully.
                </p>
              )}
              <div className="mt-2">
                <button
                  onClick={handleReset}
                  className="px-3 py-1 text-xs font-medium text-red-800 bg-red-200 rounded-md hover:bg-red-300 dark:bg-red-800 dark:text-red-100 dark:hover:bg-red-700"
                >
                  Reset Monitor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error.toLowerCase().includes("email") && (
        <div className="text-sm text-center mt-1">
          <p className="text-gray-600 dark:text-gray-400">
            New user?{" "}
            <Link
              to="/register"
              className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
            >
              Create an account
            </Link>
          </p>
        </div>
      )}
    </div>
  );
};

export default LoginMonitor;

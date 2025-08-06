import React from "react";
import { Outlet, Link, useOutletContext } from "react-router-dom";

function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 relative">
      {/* Toast test area - remove after debugging */}
      <div className="absolute top-2 left-2 z-50">
        <button
          onClick={() => {
            // Find showToast in window for debugging
            const appRoot = document.getElementById("root");
            const event = new CustomEvent("test-toast", {
              detail: { message: "Test toast notification" },
            });
            appRoot.dispatchEvent(event);
            console.log("Test toast triggered");
          }}
          className="text-xs bg-gray-200 px-2 py-1 rounded"
        >
          Test Toast
        </button>
      </div>

      <div className="flex-grow flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Link to="/" className="flex justify-center">
            <h2 className="text-center text-3xl font-extrabold text-primary-600">
              AI Quiz Generator
            </h2>
          </Link>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;

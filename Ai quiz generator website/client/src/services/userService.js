import axios from "axios";

// Get all users (admin only)
export const getAllUsers = async () => {
  try {
    const response = await axios.get("/api/user");
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to fetch users",
    };
  }
};

// Promote user to admin (admin only)
export const promoteToAdmin = async (userId) => {
  try {
    const response = await axios.put(`/api/user/promote-to-admin/${userId}`);
    return {
      success: true,
      message: response.data.message,
      data: response.data.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to promote user to admin",
    };
  }
};

// Register a new admin (admin only)
export const registerAdmin = async (email, password) => {
  try {
    const response = await axios.post("/api/auth/register-admin", {
      email,
      password,
    });
    return {
      success: true,
      message: response.data.message,
      data: response.data.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to register admin user",
    };
  }
};

export default {
  getAllUsers,
  promoteToAdmin,
  registerAdmin,
};

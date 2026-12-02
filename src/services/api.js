import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || window.location.origin;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
  withCredentials: true,
});

/**
 * Send contact form message to the backend
 * @param {{ name: string, email: string, subject: string, message: string }} formData
 */
export const sendContactMessage = async (formData) => {
  try {
    const response = await apiClient.post("/api/contact", formData);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    let errorMessage = "Unable to send message. Please try again or email directly.";
    
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.code === "ECONNABORTED") {
      errorMessage = "Request timed out. Please verify server connectivity or email directly.";
    } else if (!error.response) {
      errorMessage = "Server connection unavailable. Please use the email address shown in the contact section.";
    }

    return {
      success: false,
      error: errorMessage,
      details: error.response?.data?.errors || null,
    };
  }
};

/**
 * Health check endpoint probe
 */
export const checkHealth = async () => {
  try {
    const response = await apiClient.get("/api/health");
    return response.data;
  } catch (error) {
    return { status: "offline", error: error.message };
  }
};

export default apiClient;


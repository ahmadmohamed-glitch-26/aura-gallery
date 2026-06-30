const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:10000/api";

/**
 * Custom fetch wrapper for communication with the Express Backend.
 * Automatically injects headers and handles CORS credentials for HTTP-only cookies.
 * @param {string} endpoint API endpoint path (e.g. '/artworks')
 * @param {object} options standard Fetch options
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${BACKEND_URL}${endpoint}`;

  // Set default configurations
  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const config = {
    credentials: "include", // Crucial for sending and receiving session HttpOnly cookies
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data.message || "Something went wrong");
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    // Inject custom message for connection timeouts
    if (error.message === "Failed to fetch") {
      error.message =
        "Unable to connect to the backend server. Please verify it is running.";
    }
    throw error;
  }
}

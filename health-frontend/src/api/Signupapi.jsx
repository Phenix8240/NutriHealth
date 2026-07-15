// Central place for all backend calls.
// Change this if your Spring Boot server runs on a different host/port.
export const API_BASE_URL = "http://localhost:8080/api";

/**
 * Low-level request helper. Logs every request/response to the console
 * so failures are easy to trace during development.
 */
async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;

  console.groupCollapsed(`[API] ${options.method || "GET"} ${url}`);
  console.log("Request options:", options);

  try {
    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

    console.log("Status:", response.status);

    if (!response.ok) {
      let errorBody;
      try {
        errorBody = await response.clone().json();
      } catch {
        errorBody = await response.text();
      }
      console.error("Error body:", errorBody);
      console.groupEnd();

      const message =
        (errorBody && errorBody.message) ||
        (typeof errorBody === "string" && errorBody) ||
        `Server responded with ${response.status}`;

      throw new ApiError(message, response.status);
    }

    // Some endpoints (e.g. DELETE) return plain text, not JSON.
    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    console.log("Response body:", data);
    console.groupEnd();

    return data;
  } catch (err) {
    if (!(err instanceof ApiError)) {
      console.error("Network error:", err);
      console.groupEnd();
      throw new ApiError(
        "Cannot connect to the server. Is Spring Boot running on port 8080?",
        0
      );
    }
    throw err;
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * POST /api/users — creates a new account.
 */
export function signupUser(user) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify(user),
  });
}

/**
 * GET /api/users/email/{email} — used to look up a user for login.
 *
 * NOTE: there is no dedicated /api/auth/login endpoint yet, so the
 * password check currently happens in the browser after fetching the
 * user record. This is fine for local development but should be
 * replaced with a real server-side login endpoint (hashed passwords,
 * no password field ever sent back to the client) before shipping.
 */
export function getUserByEmail(email) {
  return request(`/users/email/${encodeURIComponent(email)}`, {
    method: "GET",
  });
}
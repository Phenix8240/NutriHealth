import axios from "axios";

const LOGIN_LOOKUP_URL = "/api/users/email";

/**
 * Looks up a user by email.
 * GET /api/users/email/{email}
 *
 * NOTE: there is no dedicated /api/auth/login endpoint on the backend yet,
 * so Login.jsx fetches the user record here and compares the password
 * client-side. That's fine for local development, but before shipping,
 * replace this with a real POST /api/auth/login endpoint that checks a
 * hashed password server-side and never sends the password back to the
 * client.
 *
 * @param {string} email
 * @returns {Promise<object>} the user record
 * @throws {Error} with a readable message on failure
 */
export async function getUserByEmail(email) {
  const url = `${LOGIN_LOOKUP_URL}/${encodeURIComponent(email)}`;

  console.groupCollapsed("[LoginAPI] GET", url);

  try {
    const response = await axios.get(url);
    console.log("Status:", response.status);
    console.log("Response data:", response.data);
    console.groupEnd();
    return response.data;
  } catch (err) {
    console.error("Login lookup failed:", err);
    console.error("Server response:", err.response?.data);
    console.groupEnd();

    if (err.response) {
      if (err.response.status === 404) {
        throw new Error("Invalid email or password.");
      }
      const data = err.response.data;
      const message =
        (typeof data === "string" && data) ||
        data?.message ||
        `Login failed (status ${err.response.status}).`;
      throw new Error(message);
    } else if (err.request) {
      throw new Error("Cannot connect to the server. Is Spring Boot running on port 8080?");
    } else {
      throw new Error(err.message || "Something went wrong while logging in.");
    }
  }
}
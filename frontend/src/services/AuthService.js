const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const AUTH_API = `${BASE_URL}/auth`;

const parseErrorMessage = async (response, fallbackMessage) => {
  const contentType = response.headers.get("content-type") || "";

  try {
    if (contentType.includes("application/json")) {
      const data = await response.json();
      return data?.message || data?.error || fallbackMessage;
    }

    const text = await response.text();
    return text?.trim() || fallbackMessage;
  } catch {
    return fallbackMessage;
  }
};

// REGISTER
export const registerUser = async (userData) => {
  const response = await fetch(`${AUTH_API}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, "Registration failed");
    throw new Error(message);
  }

  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json")
    ? response.json()
    : response.text();
};

// LOGIN
export const loginUser = async (credentials) => {
  const response = await fetch(`${AUTH_API}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const rawMessage = await parseErrorMessage(
      response,
      "Invalid username or password"
    );
    const message =
      response.status === 401 ||
      rawMessage.toLowerCase() === "unauthorized"
        ? "Invalid username or password"
        : rawMessage;

    throw new Error(message);
    throw new Error(message);
  }

  const data = await response.json();
  sessionStorage.setItem("token", data.accessToken);
  return data;
};

// GET JWT TOKEN
export const getToken = () => {
  return sessionStorage.getItem("token");
};

// LOGOUT
export const logoutUser = () => {
  sessionStorage.removeItem("token");
};

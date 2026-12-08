import { getToken } from "./AuthService";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const STUDENT_API = `${BASE_URL}/student`;

const authHeaders = (includeJson = false) => {
  const headers = {
    Authorization: `Bearer ${getToken()}`,
  };

  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
};

const handleResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data.message || "Student request failed";
    throw new Error(message);
  }

  return data;
};

export const helloStudent = async () => {
  const response = await fetch(`${STUDENT_API}/hello`, {
    method: "GET",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const getAllEvents = async () => {
  const response = await fetch(STUDENT_API, {
    method: "GET",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const saveEvent = async (id) => {
  const response = await fetch(`${STUDENT_API}/save/${id}`, {
    method: "POST",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const getSavedEvents = async () => {
  const response = await fetch(`${STUDENT_API}/saved`, {
    method: "GET",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const unsaveEvent = async (id) => {
  const response = await fetch(`${STUDENT_API}/save/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const registerForEvent = async (id, registerDTO) => {
  const response = await fetch(`${STUDENT_API}/register/${id}`, {
    method: "POST",
    headers: authHeaders(true),
    body: JSON.stringify(registerDTO),
  });

  return handleResponse(response);
};

export const getRegisteredEvents = async () => {
  const response = await fetch(`${STUDENT_API}/register-events`, {
    method: "GET",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const getCancelledEvents = async () => {
  const response = await fetch(`${STUDENT_API}/cancelled-events`, {
    method: "GET",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const cancelRegistration = async (id) => {
  const response = await fetch(`${STUDENT_API}/cancel/${id}`, {
    method: "POST",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const createStudentProfile = async (studentProfileDTO) => {
  const response = await fetch(`${STUDENT_API}/profile`, {
    method: "POST",
    headers: authHeaders(true),
    body: JSON.stringify(studentProfileDTO),
  });

  return handleResponse(response);
};

export const updateStudentProfile = async (studentProfileDTO) => {
  const response = await fetch(`${STUDENT_API}/profile`, {
    method: "PUT",
    headers: authHeaders(true),
    body: JSON.stringify(studentProfileDTO),
  });

  return handleResponse(response);
};

export const getStudentProfile = async () => {
  const response = await fetch(`${STUDENT_API}/profile`, {
    method: "GET",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

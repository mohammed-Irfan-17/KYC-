import { getToken } from "./AuthService";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const PROFILE_IMAGE_API = `${BASE_URL}/profile/image`;
const EVENT_IMAGE_API = `${BASE_URL}/organizer/events`;
const authHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
});

const handleResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data.message || data.error || "Image request failed";
    throw new Error(message);
  }

  return data;
};

export const uploadProfileImage = async (file) => {
  const body = new FormData();
  body.append("file", file);

  const response = await fetch(PROFILE_IMAGE_API, {
    method: "POST",
    headers: authHeaders(),
    body,
  });

  return handleResponse(response);
};

export const deleteProfileImage = async () => {
  const response = await fetch(PROFILE_IMAGE_API, {
    method: "DELETE",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

export const uploadEventImage = async (eventId, file) => {
  const body = new FormData();
  body.append("file", file);

  const response = await fetch(`${EVENT_IMAGE_API}/${eventId}/image`, {
    method: "POST",
    headers: authHeaders(),
    body,
  });

  return handleResponse(response);
};

export const deleteEventImage = async (eventId) => {
  const response = await fetch(`${EVENT_IMAGE_API}/${eventId}/image`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  return handleResponse(response);
};

import { getToken } from "./AuthService";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const ORGANIZER_API = `${BASE_URL}/organizer`;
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
                : data.message || "Organizer request failed";
        throw new Error(message);
    }

    return data;
};

export const helloOrganizer = async () => {
    const response = await fetch(`${ORGANIZER_API}/hello`, {
        method: "GET",
        headers: authHeaders(),
    });

    return handleResponse(response);
};

export const createEvent = async (eventCreateDTO) => {
    const response = await fetch(ORGANIZER_API, {
        method: "POST",
        headers: authHeaders(true),
        body: JSON.stringify(eventCreateDTO),
    });

    return handleResponse(response);
};

export const saveDraftEvent = async (eventCreateDTO) => {
    const response = await fetch(`${ORGANIZER_API}/draft`, {
        method: "POST",
        headers: authHeaders(true),
        body: JSON.stringify(eventCreateDTO),
    });

    return handleResponse(response);
};

export const cancelEvent = async (id) => {
    const response = await fetch(`${ORGANIZER_API}/cancel/${id}`, {
        method: "POST",
        headers: authHeaders(),
    });

    return handleResponse(response);
};

export const getMyEvents = async () => {
    const response = await fetch(ORGANIZER_API, {
        method: "GET",
        headers: authHeaders(),
    });

    return handleResponse(response);
};

export const getEventById = async (id) => {
    const response = await fetch(`${ORGANIZER_API}/${id}`, {
        method: "GET",
        headers: authHeaders(),
    });

    return handleResponse(response);
};

export const updateEvent = async (eventUpdateDTO) => {
    const response = await fetch(ORGANIZER_API, {
        method: "PUT",
        headers: authHeaders(true),
        body: JSON.stringify(eventUpdateDTO),
    });

    return handleResponse(response);
};

export const getApplicants = async (id) => {
    const response = await fetch(`${ORGANIZER_API}/applicants/${id}`, {
        method: "POST",
        headers: authHeaders(),
    });

    return handleResponse(response);
};

export const createOrganizerProfile = async (organizerProfileDTO) => {
    const response = await fetch(`${ORGANIZER_API}/profile`, {
        method: "POST",
        headers: authHeaders(true),
        body: JSON.stringify(organizerProfileDTO),
    });

    return handleResponse(response);
};

export const updateOrganizerProfile = async (organizerProfileDTO) => {
    const response = await fetch(`${ORGANIZER_API}/profile`, {
        method: "PUT",
        headers: authHeaders(true),
        body: JSON.stringify(organizerProfileDTO),
    });

    return handleResponse(response);
};

export const getOrganizerProfile = async () => {
    const response = await fetch(`${ORGANIZER_API}/profile`, {
        method: "GET",
        headers: authHeaders(),
    });

    return handleResponse(response);
};

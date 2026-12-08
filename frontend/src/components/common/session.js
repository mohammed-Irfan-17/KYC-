export function readSession() {
  try {
    const token = sessionStorage.getItem("token");
    if (!token) {
      return null;
    }

    const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(decodeURIComponent(escape(atob(encoded))));

    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      return null;
    }

    const authorities = payload.authorities || [];
    const role = authorities
      .find((authority) => /STUDENT|ORGANIZER/i.test(authority))
      ?.replace(/^ROLE_/, "")
      .toUpperCase();

    return role ? { role, username: payload.sub || "Campus member" } : null;
  } catch {
    return null;
  }
}

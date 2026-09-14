const API_URL = "http://127.0.0.1:8000";

function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("lifeos_access_token");
}

export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = getToken();

  const headers = new Headers(options.headers);

  if (token) {
    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  if (response.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem(
        "lifeos_access_token"
      );

      window.location.href = "/login";
    }

    throw new Error(
      "Authentication required"
    );
  }

  if (!response.ok) {
    let message = "Something went wrong";

    try {
      const data = await response.json();

      if (data?.detail) {
        message = data.detail;
      }
    } catch {
      // Ignore JSON parsing errors
    }

    throw new Error(message);
  }

  return response;
}

export async function apiGet(
  endpoint: string
) {
  return apiFetch(endpoint, {
    method: "GET",
  });
}

export async function apiPost(
  endpoint: string,
  body?: unknown
) {
  return apiFetch(endpoint, {
    method: "POST",
    body:
      body instanceof FormData
        ? body
        : JSON.stringify(body),
  });
}

export async function apiPut(
  endpoint: string,
  body?: unknown
) {
  return apiFetch(endpoint, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function apiDelete(
  endpoint: string
) {
  return apiFetch(endpoint, {
    method: "DELETE",
  });
}
const API_URL = "";

export async function fetchProfile() {
  const res = await fetch(`${API_URL}/api/profile`);
  return res.json();
}

export async function fetchProjects() {
  const res = await fetch(`${API_URL}/api/projects`);
  return res.json();
}

export async function fetchPosts() {
  const res = await fetch(`${API_URL}/api/posts`);
  return res.json();
}

export async function fetchPost(slug: string) {
  const res = await fetch(`${API_URL}/api/posts/${slug}`);
  if (!res.ok) return null;
  return res.json();
}

export async function login(username: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Login failed");
  const data = await res.json();
  localStorage.setItem("admin_token", data.accessToken);
  return data;
}

export function getAuthToken() {
  return localStorage.getItem("admin_token");
}

export function logout() {
  localStorage.removeItem("admin_token");
}

export async function adminUpdateProfile(data: any) {
  const res = await fetch(`${API_URL}/api/admin/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function adminAddProject(formData: FormData) {
  const res = await fetch(`${API_URL}/api/admin/projects`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getAuthToken()}`,
    },
    body: formData,
  });
  return res.json();
}

export async function adminDeleteProject(id: number) {
  const res = await fetch(`${API_URL}/api/admin/projects/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getAuthToken()}`,
    },
  });
  return res.json();
}

export async function adminAddPost(data: any) {
  const res = await fetch(`${API_URL}/api/admin/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function adminUpdatePost(id: number, data: any) {
  const res = await fetch(`${API_URL}/api/admin/posts/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function adminDeletePost(id: number) {
  const res = await fetch(`${API_URL}/api/admin/posts/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getAuthToken()}`,
    },
  });
  return res.json();
}

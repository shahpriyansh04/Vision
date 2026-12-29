import { api } from "@/lib/api";
import { saveLecture } from "@/lib/lecture";

// Login function. Throws an Error with the server's message when it fails.
export const login = async (email, password) => {
  const data = await api("/api/auth/login", { email, password });
  localStorage.setItem("token", data.token); // Store token
  return data;
};

// Register function
export const register = async (name, email, password) => {
  const data = await api("/api/auth/register", { name, email, password });
  localStorage.setItem("token", data.token); // Store token
  return data;
};

// The signed-in user from the stored token, or null
export const currentUser = () => {
  try {
    const payload = localStorage.getItem("token").split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
    const user = JSON.parse(new TextDecoder().decode(bytes));
    return user.exp * 1000 > Date.now() ? user : null;
  } catch {
    return null;
  }
};

// Logout function
export const logout = () => {
  localStorage.removeItem("token"); // Remove token
  saveLecture(null);
};

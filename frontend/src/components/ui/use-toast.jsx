import { toast as sonnerToast } from "sonner"; // Sonner for Next.js

// options: { description, type: "success" | "error" | "info" }
export const toast = (message, { type = "success", ...options } = {}) => {
  sonnerToast[type](message, options);
};

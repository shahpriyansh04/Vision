"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/utils/auth";
import AuthForm from "@/components/auth-form";
import { CollisionSlide } from "@/components/lecture-slide";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.push("/test"); // Redirect on success
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthForm
      title="Login"
      fields={[
        { label: "Email", type: "email", value: email, onChange: setEmail, autoComplete: "email" },
        { label: "Password", type: "password", value: password, onChange: setPassword, autoComplete: "current-password" },
      ]}
      onSubmit={handleLogin}
      loading={loading}
      error={error}
      other={{ text: "No account yet?", href: "/register", label: "Sign up" }}
      Slide={CollisionSlide}
    />
  );
}

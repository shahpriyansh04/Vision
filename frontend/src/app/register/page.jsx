"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/utils/auth";
import AuthForm from "@/components/auth-form";
import { ChainingSlide } from "@/components/lecture-slide";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      router.push("/test"); // Redirect on success
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthForm
      title="Sign Up"
      fields={[
        { label: "Name", type: "text", value: name, onChange: setName, autoComplete: "name" },
        { label: "Email", type: "email", value: email, onChange: setEmail, autoComplete: "email" },
        { label: "Password", type: "password", value: password, onChange: setPassword, autoComplete: "new-password" },
      ]}
      onSubmit={handleRegister}
      loading={loading}
      error={error}
      other={{ text: "Already have an account?", href: "/login", label: "Login" }}
      Slide={ChainingSlide}
    />
  );
}

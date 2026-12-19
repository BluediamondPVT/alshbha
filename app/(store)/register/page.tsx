"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { signIn, signOut, useSession } from "next-auth/react";
import { Crown, Sparkles, User, AlertCircle, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const { data: session, status } = useSession();
  const [avatarError, setAvatarError] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch (err) {
      console.error(err);
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const fullName = `${formData.firstName} ${formData.lastName}`.trim();
    if (!fullName) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!formData.email) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create account.");
        setIsSubmitting(false);
        return;
      }

      // Automatically sign in upon successful registration
      const signInRes = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (signInRes?.error) {
        setRegistered(true);
      } else {
        window.location.href = "/account";
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // If already authenticated, show the royal authenticated card
  if (status === "authenticated" && session?.user) {
    const isAdmin = (session.user as { role?: string }).role === "ADMIN";

    return (
      <div className="alsh-register-page">
        <div className="tf-page-title style-2">
          <div className="container-full">
            <div className="heading text-center">Register Atelier Account</div>
          </div>
        </div>

        <section className="flat-spacing-10">
          <div className="container">
            <div
              style={{
                maxWidth: "540px",
                margin: "0 auto",
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                border: "1.5px solid rgba(212, 175, 55, 0.3)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                padding: "40px 24px",
                textAlign: "center",
              }}
            >
              <div style={{ marginBottom: "18px", display: "inline-block" }}>
                {session.user.image && !avatarError ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User"}
                    width={80}
                    height={80}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    style={{
                      width: "80px",
                      height: "80px",
                      borderRadius: "50%",
                      border: "3px solid #d4af37",
                      objectFit: "cover",
                      boxShadow: "0 4px 14px rgba(212, 175, 55, 0.25)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "80px",
                      height: "80px",
                      borderRadius: "50%",
                      backgroundColor: "#d4af37",
                      color: "#000",
                      fontWeight: 700,
                      fontSize: "32px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto",
                    }}
                  >
                    {(session.user.name || "A")[0].toUpperCase()}
                  </div>
                )}
              </div>

              <h4 style={{ fontWeight: 700, color: "#171513", marginBottom: "6px" }}>
                {session.user.name || "Royal Member"}
              </h4>
              <p style={{ color: "#777", fontSize: "14px", marginBottom: "12px" }}>
                {session.user.email}
              </p>

              <div
                style={{
                  backgroundColor: "#FAF8F5",
                  borderRadius: "8px",
                  border: "1px solid #ebd9b0",
                  padding: "16px",
                  marginBottom: "24px",
                  color: "#171513",
                  fontSize: "14px",
                  lineHeight: "1.5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                <Sparkles size={16} color="#b58428" />
                <span><strong>You already have an active atelier account.</strong> You are currently signed in.</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <Link
                  href="/account"
                  className="tf-btn w-100 radius-3 btn-gold-action justify-content-center"
                  style={{
                    backgroundColor: "#d4af37",
                    borderColor: "#d4af37",
                    color: "#171513",
                    fontWeight: 700,
                    fontSize: "15px",
                    padding: "13px 20px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <User size={16} />
                  <span>Enter My Royal Profile</span>
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    className="tf-btn w-100 radius-3 justify-content-center"
                    style={{
                      backgroundColor: "#171513",
                      borderColor: "#171513",
                      color: "#d4af37",
                      fontWeight: 700,
                      fontSize: "15px",
                      padding: "13px 20px",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#241f1a";
                      e.currentTarget.style.color = "#f0d076";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#171513";
                      e.currentTarget.style.color = "#d4af37";
                    }}
                  >
                     Open Admin Dashboard
                  </Link>
                )}

                <Link
                  href="/"
                  className="tf-btn w-100 radius-3 btn-line justify-content-center"
                  style={{
                    color: "#171513",
                    borderColor: "#d5d5d5",
                    fontWeight: 600,
                    padding: "11px 20px",
                  }}
                >
                  Return to Storefront
                </Link>

                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/register" })}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#888",
                    cursor: "pointer",
                    fontSize: "13px",
                    marginTop: "8px",
                    textDecoration: "underline",
                  }}
                >
                  Sign out / Register different account
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="alsh-register-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Register Atelier Account</div>
        </div>
      </div>

      <section className="flat-spacing-10">
        <div className="container">
          <div className="form-register-wrap" style={{ maxWidth: "560px", margin: "0 auto" }}>
            <div className="flat-title align-items-start gap-0 mb_24 px-0">
              <h5 className="mb_12">Create Your Royal Bespoke Account</h5>
              <p className="text_black-2">
                Sign up for early wedding season collection access, bespoke tailoring consultations, and private groom events.
              </p>
            </div>

            {/* 1-Click Google Sign In */}
            <div className="mb_30">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading}
                className="w-100 d-flex align-items-center justify-content-center gap-10"
                style={{
                  height: "52px",
                  borderRadius: "6px",
                  border: "1.5px solid #d4af37",
                  backgroundColor: "#ffffff",
                  color: "#171513",
                  fontWeight: 600,
                  fontSize: "15px",
                  letterSpacing: "0.3px",
                  boxShadow: "0 2px 10px rgba(212, 175, 55, 0.15)",
                  cursor: isGoogleLoading ? "not-allowed" : "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                {isGoogleLoading ? (
                  <span>Connecting to Google...</span>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                      <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.97 0 12s.45 3.83 1.25 5.42l4.03-3.15z"/>
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                    </svg>
                    <span>1-Click Sign Up with Google</span>
                  </>
                )}
              </button>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  margin: "24px 0 20px 0",
                  color: "#8b949e",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                <div style={{ flex: 1, height: "1px", backgroundColor: "#e1e4e8" }} />
                <span>or register with email</span>
                <div style={{ flex: 1, height: "1px", backgroundColor: "#e1e4e8" }} />
              </div>
            </div>

            {registered ? (
              <div
                className="p-4 rounded text-center"
                style={{ backgroundColor: "#FAF8F5", border: "1px solid #B58428" }}
              >
                <h5 style={{ color: "#B58428", marginBottom: "12px" }}>Welcome, {formData.firstName}!</h5>
                <p className="mb-4">Your royal bespoke account has been created successfully.</p>
                <Link
                  href="/collections/sherwani"
                  className="tf-btn btn-fill radius-3"
                  style={{ backgroundColor: "#171513", borderColor: "#171513" }}
                >
                  Explore Royal Collections
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {errorMsg && (
                  <div
                    className="mb_20 p-3 rounded"
                    style={{
                      backgroundColor: "#fff5f5",
                      border: "1px solid #ffc9c9",
                      color: "#c92a2a",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <AlertCircle size={16} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="tf-field style-1 mb_15">
                  <input
                    className="tf-field-input tf-input"
                    placeholder=" "
                    type="text"
                    id="first-name"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                  <label className="tf-field-label fw-4 text_black-2" htmlFor="first-name">
                    First Name *
                  </label>
                </div>

                <div className="tf-field style-1 mb_15">
                  <input
                    className="tf-field-input tf-input"
                    placeholder=" "
                    type="text"
                    id="last-name"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                  <label className="tf-field-label fw-4 text_black-2" htmlFor="last-name">
                    Last Name
                  </label>
                </div>

                <div className="tf-field style-1 mb_15">
                  <input
                    className="tf-field-input tf-input"
                    placeholder=" "
                    type="email"
                    id="reg-email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <label className="tf-field-label fw-4 text_black-2" htmlFor="reg-email">
                    Email Address *
                  </label>
                </div>

                <div className="tf-field style-1 mb_30">
                  <input
                    className="tf-field-input tf-input"
                    placeholder=" "
                    type="password"
                    id="reg-password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <label className="tf-field-label fw-4 text_black-2" htmlFor="reg-password">
                    Password (Min 6 Characters) *
                  </label>
                </div>

                <div className="mb_20">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
                    style={{
                      backgroundColor: "#171513",
                      borderColor: "#171513",
                      cursor: isSubmitting ? "not-allowed" : "pointer",
                      opacity: isSubmitting ? 0.7 : 1,
                    }}
                  >
                    {isSubmitting ? "Creating Bespoke Account..." : "Create Account"}
                  </button>
                </div>

                <div className="text-center">
                  <span className="text_black-2 fs-14">Already have an atelier account? </span>
                  <Link href="/login" className="tf-btn btn-line fs-14">
                    Log in here
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

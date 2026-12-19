"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { signIn, signOut, useSession } from "next-auth/react";
import { Crown, Sparkles, User, AlertCircle, ArrowRight } from "lucide-react";
import { WHATSAPP_PHONE } from "@/lib/cartStore";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const [avatarError, setAvatarError] = useState(false);
  const [isRecover, setIsRecover] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [recoverEmail, setRecoverEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch (err) {
      console.error(err);
      setStatusMsg("Google sign in failed. Please try again.");
      setIsGoogleLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    if (!loginEmail || !loginPassword) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await signIn("credentials", {
        email: loginEmail,
        password: loginPassword,
        redirect: false,
      });

      if (res?.error) {
        setErrorMsg("Invalid email or password. Please verify your bespoke credentials.");
        setIsLoggingIn(false);
        return;
      }

      setStatusMsg("Welcome back to Alsh Designer Atelier. Redirecting...");
      window.location.href = "/account";
    } catch (err) {
      console.error(err);
      setErrorMsg("Sign in failed. Please verify your details or use Google Sign-In.");
      setIsLoggingIn(false);
    }
  };

  const handleRecover = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoverEmail) return;
    const text = `Hello Alsh Designer Concierge! I need assistance recovering access to my account (${recoverEmail}).`;
    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`, "_blank");
    setStatusMsg("Use Google 1-Click Sign-In or connect with our WhatsApp Concierge tab for instant account assistance.");
  };

  // If already authenticated, show the royal authenticated card
  if (status === "authenticated" && session?.user) {
    const isAdmin = (session.user as { role?: string }).role === "ADMIN";

    return (
      <div className="alsh-login-page">
        <div className="tf-page-title style-2">
          <div className="container-full">
            <div className="heading text-center">My Royal Account</div>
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
              {/* User Avatar */}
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

              {isAdmin ? (
                <div style={{ marginBottom: "20px" }}>
                  <span
                    style={{
                      backgroundColor: "#d4af37",
                      color: "#000",
                      fontWeight: 700,
                      fontSize: "11px",
                      padding: "4px 12px",
                      borderRadius: "20px",
                      letterSpacing: "0.5px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <Crown size={12} strokeWidth={2.2} />
                    <span>ATELIER ADMIN PRIVILEGES</span>
                  </span>
                </div>
              ) : (
                <div style={{ marginBottom: "20px" }}>
                  <span
                    style={{
                      backgroundColor: "rgba(212, 175, 55, 0.15)",
                      color: "#B58428",
                      fontWeight: 600,
                      fontSize: "11px",
                      padding: "4px 12px",
                      borderRadius: "20px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <Sparkles size={12} />
                    <span>ROYAL BESPOKE MEMBER</span>
                  </span>
                </div>
              )}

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
                <span><strong>You are signed in!</strong> Your session is active across all devices.</span>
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
                  <span>Go to My Royal Profile</span>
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
                  Explore Storefront
                </Link>

                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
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
                  Sign out / Switch account
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="alsh-login-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">My Royal Account</div>
        </div>
      </div>

      <section className="flat-spacing-10">
        <div className="container">
          <div className="tf-grid-layout lg-col-2 tf-login-wrap">
            <div className="tf-login-form">
              {statusMsg && (
                <div
                  className="mb-4 p-3 rounded"
                  style={{ backgroundColor: "#FAF8F5", border: "1px solid #B58428", color: "#171513" }}
                >
                  {statusMsg}
                </div>
              )}

              {/* 1-Click Google OAuth Button */}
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
                      <span>Continue with Google</span>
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
                  <span>or with email</span>
                  <div style={{ flex: 1, height: "1px", backgroundColor: "#e1e4e8" }} />
                </div>
              </div>

              {isRecover ? (
                <div id="recover">
                  <h5 className="mb_24">Account &amp; Password Assistance</h5>
                  <p className="mb_30">
                    For instant access, use <strong>Continue with Google</strong> above, or enter your email below to connect with our WhatsApp Concierge for manual verification.
                  </p>
                  <form onSubmit={handleRecover}>
                    <div className="tf-field style-1 mb_15">
                      <input
                        className="tf-field-input tf-input"
                        placeholder=" "
                        type="email"
                        id="recover-email"
                        required
                        value={recoverEmail}
                        onChange={(e) => setRecoverEmail(e.target.value)}
                      />
                      <label className="tf-field-label fw-4 text_black-2" htmlFor="recover-email">
                        Email Address *
                      </label>
                    </div>
                    <div className="mb_20">
                      <button
                        type="button"
                        onClick={() => setIsRecover(false)}
                        className="tf-btn btn-line"
                        style={{ border: "none", background: "transparent", cursor: "pointer" }}
                      >
                        Cancel
                      </button>
                    </div>
                    <div>
                      <button
                        type="submit"
                        className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
                        style={{ backgroundColor: "#171513", borderColor: "#171513" }}
                      >
                        Reset via WhatsApp Concierge
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div id="login">
                  <h5 className="mb_24">Log in with Email</h5>
                  <form onSubmit={handleLogin}>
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
                        type="email"
                        id="login-email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                      />
                      <label className="tf-field-label fw-4 text_black-2" htmlFor="login-email">
                        Email Address *
                      </label>
                    </div>
                    <div className="tf-field style-1 mb_30">
                      <input
                        className="tf-field-input tf-input"
                        placeholder=" "
                        type="password"
                        id="login-password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                      />
                      <label className="tf-field-label fw-4 text_black-2" htmlFor="login-password">
                        Password *
                      </label>
                    </div>
                    <div className="mb_20">
                      <button
                        type="button"
                        onClick={() => setIsRecover(true)}
                        className="tf-btn btn-line"
                        style={{ border: "none", background: "transparent", cursor: "pointer" }}
                      >
                        Forgot your password?
                      </button>
                    </div>
                    <div>
                      <button
                        type="submit"
                        disabled={isLoggingIn}
                        className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
                        style={{
                          backgroundColor: "#171513",
                          borderColor: "#171513",
                          cursor: isLoggingIn ? "not-allowed" : "pointer",
                          opacity: isLoggingIn ? 0.7 : 1,
                        }}
                      >
                        {isLoggingIn ? "Verifying Credentials..." : "Log in"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            <div className="tf-login-content">
              <h5 className="mb_24">New to Alsh Designer?</h5>
              <p className="mb_20">
                Join our royal bespoke circle for priority fitting appointments, wedding stylist consultations, and private lookbook access.
              </p>
              <div className="mb_24">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="tf-btn btn-line"
                  style={{ border: "none", background: "transparent", cursor: "pointer", fontWeight: 600, color: "#d4af37" }}
                >
                  <span>1-Click Sign In with Google</span>
                  <i className="icon icon-arrow1-top-left" />
                </button>
              </div>
              <Link href="/register" className="tf-btn btn-line">
                <span>Create Account with Email</span>
                <i className="icon icon-arrow1-top-left" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

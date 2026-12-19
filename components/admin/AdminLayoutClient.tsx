"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import AdminSidebar from "./AdminSidebar";

interface AdminContextType {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  setIsCollapsed: (val: boolean) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
}

const AdminContext = createContext<AdminContextType>({
  isCollapsed: false,
  toggleSidebar: () => {},
  setIsCollapsed: () => {},
  theme: "light",
  toggleTheme: () => {},
});

export const useAdmin = () => useContext(AdminContext);

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("light");

  useEffect(() => {
    queueMicrotask(() => {
      const savedSidebar = localStorage.getItem("alsh_admin_sidebar_collapsed");
      if (savedSidebar !== null) {
        setIsCollapsed(savedSidebar === "true");
      } else if (window.innerWidth < 1200) {
        setIsCollapsed(true);
      }

      const savedTheme = localStorage.getItem("alsh_admin_theme") as "dark" | "light" | null;
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }
    });
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("alsh_admin_sidebar_collapsed", String(next));
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("alsh_admin_theme", next);
      return next;
    });
  };

  return (
    <AdminContext.Provider value={{ isCollapsed, toggleSidebar, setIsCollapsed, theme, toggleTheme }}>
      <div
        className={`admin-panel ${theme === "light" ? "theme-light" : "theme-dark"}`}
        data-admin="true"
        data-theme={theme}
        style={{
          display: "flex",
          minHeight: "100vh",
          backgroundColor: "var(--neu-bg, #f7f8fa)",
          color: "var(--neu-text-primary, #111827)",
          fontFamily: '"Plus Jakarta Sans", "Plus Jakarta Sans Fallback", ui-sans-serif, system-ui, sans-serif',
          cursor: "default",
          position: "relative",
          overflowX: "hidden",
        }}
      >
        <AdminSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {children}
        </div>
      </div>
    </AdminContext.Provider>
  );
}

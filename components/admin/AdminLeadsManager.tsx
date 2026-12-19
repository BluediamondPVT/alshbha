"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  MessageCircle,
  Trash2,
  Download,
  RefreshCw,
  Phone,
  Calendar,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export interface VipLeadItem {
  id: string;
  phone: string;
  source: string;
  createdAt: string | Date;
}

interface AdminLeadsManagerProps {
  initialLeads: VipLeadItem[];
}

export default function AdminLeadsManager({ initialLeads }: AdminLeadsManagerProps) {
  const [leads, setLeads] = useState<VipLeadItem[]>(initialLeads);
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Refresh leads from server
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/leads");
      const data = await res.json();
      if (data.success && Array.isArray(data.leads)) {
        setLeads(data.leads);
        showToast("Leads refreshed successfully");
      }
    } catch {
      showToast("Failed to refresh leads");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Delete lead
  const handleDelete = async (id: string, phone: string) => {
    if (!confirm(`Are you sure you want to remove ${phone} from VIP leads?`)) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setLeads((prev) => prev.filter((lead) => lead.id !== id));
        showToast("Lead removed successfully");
      } else {
        alert(data.error || "Failed to delete lead");
      }
    } catch {
      alert("Error deleting lead");
    } finally {
      setDeletingId(null);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (leads.length === 0) {
      alert("No leads available to export.");
      return;
    }

    const headers = ["Index", "Phone Number", "Source", "Registered Date", "WhatsApp Link"];
    const rows = leads.map((lead, idx) => {
      const dateStr = new Date(lead.createdAt).toLocaleString("en-IN");
      const cleanDigits = lead.phone.replace(/\D/g, "");
      const fullPhone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
      const waLink = `https://wa.me/${fullPhone}`;
      return [
        idx + 1,
        `"${lead.phone}"`,
        `"${lead.source}"`,
        `"${dateStr}"`,
        `"${waLink}"`,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `alsh_vip_leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV export downloaded");
  };

  // Filter leads based on search query
  const filteredLeads = useMemo(() => {
    if (!searchQuery.trim()) return leads;
    const q = searchQuery.toLowerCase().trim();
    return leads.filter((item) => item.phone.toLowerCase().includes(q));
  }, [leads, searchQuery]);

  // Compute metrics
  const todayCount = useMemo(() => {
    const today = new Date().toDateString();
    return leads.filter((l) => new Date(l.createdAt).toDateString() === today).length;
  }, [leads]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "28px",
            right: "28px",
            zIndex: 9999,
            backgroundColor: "var(--neu-surface)",
            border: "1px solid var(--neu-gold)",
            color: "var(--neu-text-primary)",
            padding: "12px 20px",
            borderRadius: "10px",
            boxShadow: "0 8px 24px var(--neu-shadow-dark)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={16} color="#d4af37" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h1
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "24px",
                fontWeight: 700,
                color: "var(--neu-text-primary)",
                margin: 0,
                letterSpacing: "-0.3px",
              }}
            >
              VIP Customer Leads
            </h1>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "3px 10px",
                borderRadius: "20px",
                backgroundColor: "rgba(181, 132, 40, 0.12)",
                border: "1px solid rgba(181, 132, 40, 0.3)",
                color: "var(--neu-gold)",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.5px",
                textTransform: "uppercase",
              }}
            >
              <Sparkles size={11} />
              WhatsApp Outreach
            </span>
          </div>
          <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "var(--neu-text-secondary)" }}>
            Direct customer phone numbers collected through the homepage VIP modal. Initiate 1-on-1 VIP styling conversations.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="neu-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "10px 18px",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="neu-btn-gold"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "10px 18px",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Neumorphic Metric Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Card 1: Total Leads */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.5), transparent)",
            }}
          />
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Total VIP Leads
            </div>
            <div style={{ fontSize: "30px", fontWeight: 800, color: "var(--neu-text-primary)", marginTop: "6px", letterSpacing: "-0.5px" }}>
              {leads.length}
            </div>
          </div>
          <div
            className="neu-icon-well"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              color: "var(--neu-gold)",
            }}
          >
            <Users size={20} />
          </div>
        </div>

        {/* Card 2: Today's New Leads */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(34, 197, 94, 0.5), transparent)",
            }}
          />
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Registered Today
            </div>
            <div style={{ fontSize: "30px", fontWeight: 800, color: "#16a34a", marginTop: "6px", letterSpacing: "-0.5px" }}>
              +{todayCount}
            </div>
          </div>
          <div
            className="neu-icon-well"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              color: "#16a34a",
            }}
          >
            <Calendar size={20} />
          </div>
        </div>

        {/* Card 3: Ready for Outreach */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Outreach Channel
            </div>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "#16a34a", marginTop: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
              <MessageCircle size={16} />
              WhatsApp Direct
            </div>
          </div>
          <div
            className="neu-icon-well"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              color: "#16a34a",
            }}
          >
            <Phone size={20} />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div
        className="neu-inset"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "10px 16px",
          borderRadius: "10px",
        }}
      >
        <Search size={17} color="var(--neu-text-muted)" />
        <input
          type="text"
          placeholder="Search by customer mobile number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            backgroundColor: "transparent",
            border: "none",
            outline: "none",
            color: "var(--neu-text-primary)",
            fontSize: "14px",
            width: "100%",
            fontFamily: "inherit",
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="neu-btn"
            style={{
              padding: "4px 10px",
              fontSize: "12px",
              cursor: "pointer",
              borderRadius: "8px",
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Main Leads Table */}
      <div
        className="neu-card"
        style={{
          overflow: "hidden",
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              fontSize: "13px",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "var(--neu-table-head)",
                  borderBottom: "1px solid var(--neu-border)",
                  color: "var(--neu-text-secondary)",
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "0.7px",
                }}
              >
                <th style={{ padding: "14px 20px", width: "60px" }}>#</th>
                <th style={{ padding: "14px 20px" }}>VIP Customer Mobile</th>
                <th style={{ padding: "14px 20px" }}>Lead Source</th>
                <th style={{ padding: "14px 20px" }}>Captured At</th>
                <th style={{ padding: "14px 20px", textAlign: "right" }}>Direct Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      padding: "60px 20px",
                      textAlign: "center",
                      color: "var(--neu-text-secondary)",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                      <div
                        className="neu-icon-well"
                        style={{
                          width: "54px",
                          height: "54px",
                          borderRadius: "50%",
                          color: "var(--neu-text-muted)",
                        }}
                      >
                        <Users size={22} />
                      </div>
                      <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                        {searchQuery ? "No matching mobile numbers found" : "No VIP leads captured yet"}
                      </div>
                      <p style={{ margin: 0, fontSize: "13px", color: "var(--neu-text-secondary)", maxWidth: "360px" }}>
                        {searchQuery
                          ? "Try searching for another phone number or clear your search query."
                          : "When visitors enter their phone number on the homepage VIP modal, their contact details will appear here instantly."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((item, index) => {
                  const dateObj = new Date(item.createdAt);
                  const formattedDate = dateObj.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const formattedTime = dateObj.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  // Format phone for WhatsApp
                  const rawDigits = item.phone.replace(/\D/g, "");
                  const internationalDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
                  const greeting = encodeURIComponent(
                    `Hello! Thank you for joining Alsh Designer's Royal VIP list. ✨\n\nWe are pleased to offer you exclusive early-bird access to our handcrafted designer collection: https://alshdesigner.com`
                  );
                  const whatsappUrl = `https://wa.me/${internationalDigits}?text=${greeting}`;

                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: "1px solid var(--neu-border)",
                      }}
                    >
                      {/* Index */}
                      <td style={{ padding: "14px 20px", color: "var(--neu-text-muted)", fontFamily: "monospace" }}>
                        {index + 1}
                      </td>

                      {/* Phone Number */}
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span
                            className="neu-icon-well"
                            style={{
                              fontSize: "11px",
                              padding: "4px 8px",
                              borderRadius: "6px",
                              color: "var(--neu-text-secondary)",
                              fontWeight: 700,
                            }}
                          >
                            🇮🇳 +91
                          </span>
                          <span
                            style={{
                              fontFamily: "monospace",
                              fontSize: "15px",
                              fontWeight: 700,
                              color: "var(--neu-text-primary)",
                              letterSpacing: "0.5px",
                            }}
                          >
                            {item.phone}
                          </span>
                        </div>
                      </td>

                      {/* Source */}
                      <td style={{ padding: "14px 20px" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: 700,
                            backgroundColor: "rgba(181, 132, 40, 0.1)",
                            color: "var(--neu-gold)",
                            border: "1px solid rgba(181, 132, 40, 0.25)",
                          }}
                        >
                          <Sparkles size={11} />
                          VIP Early Bird
                        </span>
                      </td>

                      {/* Date & Time */}
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ color: "var(--neu-text-primary)", fontWeight: 600 }}>
                            {formattedDate}
                          </span>
                          <span style={{ fontSize: "11px", color: "var(--neu-text-secondary)" }}>
                            {formattedTime}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "14px 20px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              padding: "7px 14px",
                              borderRadius: "8px",
                              backgroundColor: "#16a34a",
                              color: "#ffffff",
                              fontSize: "12px",
                              fontWeight: 600,
                              textDecoration: "none",
                            }}
                          >
                            <MessageCircle size={14} />
                            <span>Chat on WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id, item.phone)}
                            disabled={deletingId === item.id}
                            title="Remove lead"
                            className="neu-btn"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              width: "34px",
                              height: "34px",
                              borderRadius: "8px",
                              color: "var(--neu-text-secondary)",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

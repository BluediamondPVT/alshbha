"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
  type ScriptableContext,
} from "chart.js";
import { Line, Bar, Doughnut, PolarArea } from "react-chartjs-2";
import {
  IndianRupee,
  TrendingUp,
  BarChart3,
  PieChart,
  Layers,
  ShoppingBag,
  ArrowRight,
  Crown,
  Users,
  CheckCircle2,
} from "lucide-react";
import { formatINR } from "@/lib/cartStore";
import { useAdmin } from "./AdminLayoutClient";

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

export interface AnalyticsOrderItem {
  title: string;
  price: number;
  quantity: number;
  categoryName: string;
}

export interface AnalyticsOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  city: string | null;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: AnalyticsOrderItem[];
}

export interface AnalyticsProduct {
  id: string;
  title: string;
  categoryName: string;
  categorySlug: string;
  price: number;
  inStock: boolean;
  isFeatured: boolean;
}

export interface AdminAnalyticsProps {
  orders: AnalyticsOrder[];
  products: AnalyticsProduct[];
  categoryCount: number;
  vipLeadCount: number;
  reelCount: number;
}

type TimeRange = "7D" | "30D" | "6M";
type TrendChartMode = "area" | "bar";
type CategoryMetricMode = "revenue" | "inventory";
type TierChartMode = "bar" | "polar";

interface TimeBucket {
  key: string;
  label: string;
  shortLabel: string;
  revenue: number;
  orders: number;
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  PENDING_WHATSAPP: { label: "Inquiry Received", color: "#d97706" },
  CONTACTED: { label: "Stylist In Touch", color: "#3b82f6" },
  MEASUREMENTS_RECEIVED: { label: "Measurements Done", color: "#a855f7" },
  IN_STITCHING: { label: "In Hand-Stitching", color: "#c99e26" },
  DISPATCHED: { label: "Dispatched", color: "#14b8a6" },
  DELIVERED: { label: "Delivered", color: "#22c55e" },
  CANCELLED: { label: "Cancelled", color: "#ef4444" },
};

function formatCompactINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${Math.round(amount)}`;
}

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLocalMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export default function AdminAnalyticsDashboard({
  orders,
  products,
  categoryCount,
  vipLeadCount,
  reelCount,
}: AdminAnalyticsProps) {
  const { theme } = useAdmin();
  const isDark = theme === "dark";

  const [timeRange, setTimeRange] = useState<TimeRange>("30D");
  const [trendMode, setTrendMode] = useState<TrendChartMode>("area");
  const [categoryMetric, setCategoryMetric] = useState<CategoryMetricMode>("revenue");
  const [tierMode, setTierMode] = useState<TierChartMode>("bar");

  // Theme-aware chart palette tokens
  const chartTheme = useMemo(
    () => ({
      gold: isDark ? "#d4af37" : "#b88a1e",
      goldSolid: "#c99e26",
      textPrimary: isDark ? "#f3f4f6" : "#1a1a1a",
      textSecondary: isDark ? "#9ca3af" : "#363636",
      grid: isDark ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.07)",
      tooltipBg: isDark ? "#1e222b" : "#ffffff",
      tooltipTitle: isDark ? "#f3f4f6" : "#111827",
      tooltipBody: isDark ? "#d1d5db" : "#374151",
      tooltipBorder: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.12)",
      cardBg: isDark ? "#181b22" : "#ffffff",
    }),
    [isDark]
  );

  // 1. Core Financial & Operational Metrics
  const kpis = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "CANCELLED");
    const totalPipelineRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const deliveredOrders = validOrders.filter((o) => o.status === "DELIVERED");
    const realizedRevenue = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const activeOrderRevenue = totalPipelineRevenue - realizedRevenue;
    const avgOrderValue = validOrders.length > 0 ? totalPipelineRevenue / validOrders.length : 0;

    const inStockCount = products.filter((p) => p.inStock).length;
    const outOfStockCount = products.length - inStockCount;
    const totalCatalogValuation = products.reduce((sum, p) => sum + p.price, 0);

    return {
      totalPipelineRevenue,
      realizedRevenue,
      activeOrderRevenue,
      avgOrderValue,
      totalOrdersCount: orders.length,
      validOrdersCount: validOrders.length,
      deliveredCount: deliveredOrders.length,
      inStockCount,
      outOfStockCount,
      totalCatalogValuation,
    };
  }, [orders, products]);

  // 2. Time-Series Buckets (7D, 30D, 6M)
  const timeBuckets = useMemo<TimeBucket[]>(() => {
    const now = new Date();
    const validOrders = orders.filter((o) => o.status !== "CANCELLED");

    if (timeRange === "7D") {
      const buckets: TimeBucket[] = [];
      const bucketMap = new Map<string, TimeBucket>();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = getLocalDateKey(d);
        const bucket: TimeBucket = {
          key,
          label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
          shortLabel: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
          revenue: 0,
          orders: 0,
        };
        buckets.push(bucket);
        bucketMap.set(key, bucket);
      }
      for (const order of validOrders) {
        const key = getLocalDateKey(new Date(order.createdAt));
        const target = bucketMap.get(key);
        if (target) {
          target.revenue += order.totalAmount;
          target.orders += 1;
        }
      }
      return buckets;
    }

    if (timeRange === "30D") {
      const buckets: TimeBucket[] = [];
      for (let b = 9; b >= 0; b--) {
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - b * 3);
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (b * 3 + 2));
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);

        let rev = 0;
        let cnt = 0;
        for (const order of validOrders) {
          const dt = new Date(order.createdAt);
          if (dt >= start && dt <= end) {
            rev += order.totalAmount;
            cnt += 1;
          }
        }
        const label = `${start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${end.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
        const shortLabel = end.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
        buckets.push({ key: `${b}`, label, shortLabel, revenue: rev, orders: cnt });
      }
      return buckets;
    }

    const buckets: TimeBucket[] = [];
    const monthMap = new Map<string, TimeBucket>();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = getLocalMonthKey(d);
      const bucket: TimeBucket = {
        key,
        label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
        shortLabel: d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
        revenue: 0,
        orders: 0,
      };
      buckets.push(bucket);
      monthMap.set(key, bucket);
    }
    for (const order of validOrders) {
      const key = getLocalMonthKey(new Date(order.createdAt));
      const target = monthMap.get(key);
      if (target) {
        target.revenue += order.totalAmount;
        target.orders += 1;
      }
    }
    return buckets;
  }, [orders, timeRange]);

  const rangeSummary = useMemo(() => {
    const total = timeBuckets.reduce((s, b) => s + b.revenue, 0);
    const count = timeBuckets.reduce((s, b) => s + b.orders, 0);
    return { total, count };
  }, [timeBuckets]);

  // Chart.js Data & Options for Trend Line/Bar
  const trendLineData = useMemo<ChartData<"line">>(() => {
    return {
      labels: timeBuckets.map((b) => b.shortLabel),
      datasets: [
        {
          label: "Revenue (₹)",
          data: timeBuckets.map((b) => b.revenue),
          borderColor: chartTheme.gold,
          borderWidth: 2.5,
          tension: 0.38,
          fill: true,
          backgroundColor: (context: ScriptableContext<"line">) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return "rgba(201, 158, 38, 0.16)";
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, isDark ? "rgba(212, 175, 55, 0.36)" : "rgba(201, 158, 38, 0.28)");
            gradient.addColorStop(1, "rgba(201, 158, 38, 0.0)");
            return gradient;
          },
          pointBackgroundColor: chartTheme.gold,
          pointBorderColor: chartTheme.cardBg,
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6.5,
        },
      ],
    };
  }, [timeBuckets, chartTheme, isDark]);

  const trendBarData = useMemo<ChartData<"bar">>(() => {
    return {
      labels: timeBuckets.map((b) => b.shortLabel),
      datasets: [
        {
          label: "Revenue (₹)",
          data: timeBuckets.map((b) => b.revenue),
          backgroundColor: isDark ? "rgba(212, 175, 55, 0.85)" : "rgba(201, 158, 38, 0.88)",
          hoverBackgroundColor: chartTheme.gold,
          borderRadius: 6,
          borderSkipped: false,
          maxBarThickness: 34,
        },
      ],
    };
  }, [timeBuckets, chartTheme.gold, isDark]);

  const trendOptions = useMemo<ChartOptions<"line"> & ChartOptions<"bar">>(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: chartTheme.tooltipBg,
          titleColor: chartTheme.tooltipTitle,
          bodyColor: chartTheme.tooltipBody,
          borderColor: chartTheme.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          displayColors: true,
          callbacks: {
            title: (items) => {
              const idx = items[0]?.dataIndex ?? 0;
              return timeBuckets[idx]?.label || "";
            },
            label: (ctx) => {
              const idx = ctx.dataIndex;
              const val = Number(ctx.parsed.y ?? 0);
              const cnt = timeBuckets[idx]?.orders ?? 0;
              return ` Total Amount: ${formatINR(val)} (${cnt} ${cnt === 1 ? "order" : "orders"})`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: chartTheme.textSecondary,
            font: { size: 11, weight: 500 },
          },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: chartTheme.grid },
          ticks: {
            color: chartTheme.textSecondary,
            font: { size: 11 },
            callback: (value) => formatCompactINR(Number(value)),
          },
        },
      },
    };
  }, [chartTheme, timeBuckets]);

  // 3. Order Status Donut Data
  const statusBreakdown = useMemo(() => {
    const map = new Map<string, { status: string; label: string; color: string; count: number; amount: number }>();
    for (const order of orders) {
      const meta = STATUS_META[order.status] || { label: order.status, color: "#94a3b8" };
      const existing = map.get(order.status) || {
        status: order.status,
        label: meta.label,
        color: meta.color,
        count: 0,
        amount: 0,
      };
      existing.count += 1;
      existing.amount += order.totalAmount;
      map.set(order.status, existing);
    }
    const list = Array.from(map.values()).sort((a, b) => b.amount - a.amount);
    const totalAmount = list.reduce((s, item) => s + item.amount, 0);
    const totalCount = list.reduce((s, item) => s + item.count, 0);
    return { list, totalAmount, totalCount };
  }, [orders]);

  const statusDoughnutData = useMemo<ChartData<"doughnut">>(() => {
    return {
      labels: statusBreakdown.list.map((s) => s.label),
      datasets: [
        {
          data: statusBreakdown.list.map((s) => (statusBreakdown.totalAmount > 0 ? s.amount : s.count)),
          backgroundColor: statusBreakdown.list.map((s) => s.color),
          borderColor: chartTheme.cardBg,
          borderWidth: 3,
          borderRadius: 5,
          hoverOffset: 8,
        },
      ],
    };
  }, [statusBreakdown, chartTheme.cardBg]);

  const statusDoughnutOptions = useMemo<ChartOptions<"doughnut">>(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "68%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: chartTheme.tooltipBg,
          titleColor: chartTheme.tooltipTitle,
          bodyColor: chartTheme.tooltipBody,
          borderColor: chartTheme.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => {
              const item = statusBreakdown.list[ctx.dataIndex];
              if (!item) return "";
              const share =
                statusBreakdown.totalAmount > 0
                  ? Math.round((item.amount / statusBreakdown.totalAmount) * 100)
                  : 0;
              return ` ${formatINR(item.amount)} • ${item.count} ${item.count === 1 ? "order" : "orders"} (${share}%)`;
            },
          },
        },
      },
    };
  }, [chartTheme, statusBreakdown]);

  // 4. Category Breakdown Data (Horizontal Bar Chart)
  const categoryStats = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        revenue: number;
        unitsSold: number;
        pieces: number;
        inStock: number;
        outOfStock: number;
        catalogValue: number;
      }
    >();

    for (const p of products) {
      const existing = map.get(p.categoryName) || {
        name: p.categoryName,
        revenue: 0,
        unitsSold: 0,
        pieces: 0,
        inStock: 0,
        outOfStock: 0,
        catalogValue: 0,
      };
      existing.pieces += 1;
      if (p.inStock) {
        existing.inStock += 1;
      } else {
        existing.outOfStock += 1;
      }
      existing.catalogValue += p.price;
      map.set(p.categoryName, existing);
    }

    for (const order of orders) {
      if (order.status === "CANCELLED") continue;
      for (const item of order.items) {
        const catName = item.categoryName || "Other Couture";
        const existing = map.get(catName) || {
          name: catName,
          revenue: 0,
          unitsSold: 0,
          pieces: 0,
          inStock: 0,
          outOfStock: 0,
          catalogValue: 0,
        };
        existing.revenue += item.price * item.quantity;
        existing.unitsSold += item.quantity;
        map.set(catName, existing);
      }
    }

    const list = Array.from(map.values());
    if (categoryMetric === "revenue") {
      list.sort((a, b) => b.revenue - a.revenue || b.catalogValue - a.catalogValue);
    } else {
      list.sort((a, b) => b.pieces - a.pieces || b.catalogValue - a.catalogValue);
    }
    const totalSales = list.reduce((s, c) => s + c.revenue, 0);
    return { list, totalSales };
  }, [products, orders, categoryMetric]);

  const categoryBarData = useMemo<ChartData<"bar">>(() => {
    const labels = categoryStats.list.map((c) => c.name);
    if (categoryMetric === "revenue") {
      return {
        labels,
        datasets: [
          {
            label: "Order Revenue (₹)",
            data: categoryStats.list.map((c) => c.revenue),
            backgroundColor: chartTheme.gold,
            borderRadius: 6,
            maxBarThickness: 22,
          },
          {
            label: "Catalog Valuation (₹)",
            data: categoryStats.list.map((c) => c.catalogValue),
            backgroundColor: isDark ? "rgba(59, 130, 246, 0.45)" : "rgba(59, 130, 246, 0.25)",
            borderRadius: 6,
            maxBarThickness: 22,
          },
        ],
      };
    }

    return {
      labels,
      datasets: [
        {
          label: "In Stock",
          data: categoryStats.list.map((c) => c.inStock),
          backgroundColor: "#22c55e",
          borderRadius: 5,
          stack: "stock",
          maxBarThickness: 22,
        },
        {
          label: "Sold Out",
          data: categoryStats.list.map((c) => c.outOfStock),
          backgroundColor: "#d97706",
          borderRadius: 5,
          stack: "stock",
          maxBarThickness: 22,
        },
      ],
    };
  }, [categoryStats, categoryMetric, chartTheme.gold, isDark]);

  const categoryBarOptions = useMemo<ChartOptions<"bar">>(() => {
    return {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            color: chartTheme.textSecondary,
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            font: { size: 11, weight: 600 },
          },
        },
        tooltip: {
          backgroundColor: chartTheme.tooltipBg,
          titleColor: chartTheme.tooltipTitle,
          bodyColor: chartTheme.tooltipBody,
          borderColor: chartTheme.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => {
              const cat = categoryStats.list[ctx.dataIndex];
              if (categoryMetric === "revenue") {
                return ` ${ctx.dataset.label}: ${formatINR(Number(ctx.parsed.x ?? 0))}`;
              }
              return ` ${ctx.dataset.label}: ${ctx.parsed.x} pieces (Val: ${formatCompactINR(cat?.catalogValue ?? 0)})`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          stacked: categoryMetric === "inventory",
          border: { display: false },
          grid: { color: chartTheme.grid },
          ticks: {
            color: chartTheme.textSecondary,
            font: { size: 11 },
            callback: (val) =>
              categoryMetric === "revenue" ? formatCompactINR(Number(val)) : `${val}`,
          },
        },
        y: {
          stacked: categoryMetric === "inventory",
          border: { display: false },
          grid: { display: false },
          ticks: {
            color: chartTheme.textPrimary,
            font: { size: 11, weight: 600 },
          },
        },
      },
    };
  }, [chartTheme, categoryStats.list, categoryMetric]);

  // 5. Price Segment Distribution (Column & PolarArea)
  const priceTiers = useMemo(() => {
    const tiers = [
      { label: "Under ₹15k", sub: "Entry Festive", min: 0, max: 14999, count: 0, catalogSum: 0, orderSum: 0, color: "#3b82f6" },
      { label: "₹15k – ₹30k", sub: "Signature Suits", min: 15000, max: 29999, count: 0, catalogSum: 0, orderSum: 0, color: "#14b8a6" },
      { label: "₹30k – ₹60k", sub: "Royal Wedding", min: 30000, max: 59999, count: 0, catalogSum: 0, orderSum: 0, color: "#c99e26" },
      { label: "₹60k+", sub: "Bespoke Couture", min: 60000, max: Infinity, count: 0, catalogSum: 0, orderSum: 0, color: "#a855f7" },
    ];

    for (const p of products) {
      const t = tiers.find((tier) => p.price >= tier.min && p.price <= tier.max);
      if (t) {
        t.count += 1;
        t.catalogSum += p.price;
      }
    }

    for (const order of orders) {
      if (order.status === "CANCELLED") continue;
      for (const item of order.items) {
        const t = tiers.find((tier) => item.price >= tier.min && item.price <= tier.max);
        if (t) {
          t.orderSum += item.price * item.quantity;
        }
      }
    }
    return tiers;
  }, [products, orders]);

  const tierBarData = useMemo<ChartData<"bar">>(() => {
    return {
      labels: priceTiers.map((t) => t.label),
      datasets: [
        {
          label: "Catalog Valuation (₹)",
          data: priceTiers.map((t) => t.catalogSum),
          backgroundColor: priceTiers.map((t) => t.color),
          borderRadius: 8,
          maxBarThickness: 44,
        },
        {
          label: "Sold Revenue (₹)",
          data: priceTiers.map((t) => t.orderSum),
          backgroundColor: isDark ? "rgba(34, 197, 94, 0.78)" : "rgba(22, 163, 74, 0.85)",
          borderRadius: 8,
          maxBarThickness: 44,
        },
      ],
    };
  }, [priceTiers, isDark]);

  const tierBarOptions = useMemo<ChartOptions<"bar">>(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            color: chartTheme.textSecondary,
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            font: { size: 11, weight: 600 },
          },
        },
        tooltip: {
          backgroundColor: chartTheme.tooltipBg,
          titleColor: chartTheme.tooltipTitle,
          bodyColor: chartTheme.tooltipBody,
          borderColor: chartTheme.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            afterTitle: (items) => {
              const t = priceTiers[items[0]?.dataIndex ?? 0];
              return t ? `${t.sub} (${t.count} catalog pieces)` : "";
            },
            label: (ctx) => ` ${ctx.dataset.label}: ${formatINR(Number(ctx.parsed.y ?? 0))}`,
          },
        },
      },
      scales: {
        x: {
          border: { display: false },
          grid: { display: false },
          ticks: {
            color: chartTheme.textPrimary,
            font: { size: 11, weight: 600 },
          },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: chartTheme.grid },
          ticks: {
            color: chartTheme.textSecondary,
            font: { size: 11 },
            callback: (val) => formatCompactINR(Number(val)),
          },
        },
      },
    };
  }, [chartTheme, priceTiers]);

  const tierPolarData = useMemo<ChartData<"polarArea">>(() => {
    return {
      labels: priceTiers.map((t) => `${t.label} (${t.count})`),
      datasets: [
        {
          data: priceTiers.map((t) => t.catalogSum),
          backgroundColor: priceTiers.map((t) => `${t.color}b8`),
          borderColor: chartTheme.cardBg,
          borderWidth: 2,
        },
      ],
    };
  }, [priceTiers, chartTheme.cardBg]);

  const tierPolarOptions = useMemo<ChartOptions<"polarArea">>(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          labels: {
            color: chartTheme.textSecondary,
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            font: { size: 11, weight: 600 },
          },
        },
        tooltip: {
          backgroundColor: chartTheme.tooltipBg,
          titleColor: chartTheme.tooltipTitle,
          bodyColor: chartTheme.tooltipBody,
          borderColor: chartTheme.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => {
              const t = priceTiers[ctx.dataIndex];
              return [
                ` Catalog Total: ${formatINR(t?.catalogSum ?? 0)}`,
                ` Sold Revenue: ${formatINR(t?.orderSum ?? 0)}`,
              ];
            },
          },
        },
      },
      scales: {
        r: {
          grid: { color: chartTheme.grid },
          angleLines: { color: chartTheme.grid },
          ticks: {
            display: false,
          },
        },
      },
    };
  }, [chartTheme, priceTiers]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* ================================================================ */}
      {/* 1. TOP REVENUE & FINANCIAL KPI CARDS                             */}
      {/* ================================================================ */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
        }}
      >
        <div className="neu-card" style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Total Pipeline Revenue
            </span>
            <div className="neu-icon-well" style={{ width: "36px", height: "36px", color: "var(--neu-gold)" }}>
              <IndianRupee size={17} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--neu-text-primary)", letterSpacing: "-0.5px" }}>
            {formatINR(kpis.totalPipelineRevenue)}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
            <span>{kpis.validOrdersCount} active orders</span>
            <span style={{ color: "var(--neu-gold)", fontWeight: 600 }}>AOV {formatINR(Math.round(kpis.avgOrderValue))}</span>
          </div>
        </div>

        <div className="neu-card" style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Delivered Revenue
            </span>
            <div className="neu-icon-well" style={{ width: "36px", height: "36px", color: "#22c55e" }}>
              <CheckCircle2 size={17} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#22c55e", letterSpacing: "-0.5px" }}>
            {formatINR(kpis.realizedRevenue)}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
            <span>{kpis.deliveredCount} delivered</span>
            <span>In-progress: {formatCompactINR(kpis.activeOrderRevenue)}</span>
          </div>
        </div>

        <div className="neu-card" style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Catalog Valuation
            </span>
            <div className="neu-icon-well" style={{ width: "36px", height: "36px", color: "#3b82f6" }}>
              <Crown size={17} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--neu-text-primary)", letterSpacing: "-0.5px" }}>
            {formatINR(kpis.totalCatalogValuation)}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
            <span>{products.length} pieces • {categoryCount} categories</span>
            <span style={{ color: "#22c55e", fontWeight: 600 }}>{kpis.inStockCount} in stock</span>
          </div>
        </div>

        <div className="neu-card" style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
              Leads &amp; Engagement
            </span>
            <div className="neu-icon-well" style={{ width: "36px", height: "36px", color: "#a855f7" }}>
              <Users size={17} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--neu-text-primary)", letterSpacing: "-0.5px" }}>
            {kpis.totalOrdersCount + vipLeadCount}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
            <span>{vipLeadCount} VIP popup • {kpis.totalOrdersCount} orders</span>
            <span>{reelCount} reels live</span>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 2. ROW 1: REVENUE TREND (AREA/BAR) + ORDER STATUS DOUGHNUT CHART */}
      {/* ================================================================ */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Chart 1: Revenue Trend (Chart.js Area Line / Bar) */}
        <div className="neu-card" style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <TrendingUp size={17} color="var(--neu-gold)" />
                <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                  Revenue &amp; Order Trend
                </h2>
              </div>
              <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "4px" }}>
                Period total:{" "}
                <strong style={{ color: "var(--neu-gold)" }}>{formatINR(rangeSummary.total)}</strong>{" "}
                &bull; {rangeSummary.count} {rangeSummary.count === 1 ? "order" : "orders"}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <div className="neu-inset" style={{ display: "inline-flex", padding: "3px", borderRadius: "8px", gap: "2px" }}>
                {(["7D", "30D", "6M"] as TimeRange[]).map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setTimeRange(range)}
                    style={{
                      padding: "4px 9px",
                      borderRadius: "6px",
                      border: "none",
                      fontSize: "11px",
                      fontWeight: 700,
                      cursor: "pointer",
                      backgroundColor: timeRange === range ? "var(--neu-gold)" : "transparent",
                      color: timeRange === range ? "#ffffff" : "var(--neu-text-secondary)",
                    }}
                  >
                    {range}
                  </button>
                ))}
              </div>

              <div className="neu-inset" style={{ display: "inline-flex", padding: "3px", borderRadius: "8px", gap: "2px" }}>
                <button
                  type="button"
                  onClick={() => setTrendMode("area")}
                  style={{
                    padding: "4px 9px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                    backgroundColor: trendMode === "area" ? "var(--neu-surface)" : "transparent",
                    color: trendMode === "area" ? "var(--neu-text-primary)" : "var(--neu-text-secondary)",
                  }}
                >
                  Area Line
                </button>
                <button
                  type="button"
                  onClick={() => setTrendMode("bar")}
                  style={{
                    padding: "4px 9px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                    backgroundColor: trendMode === "bar" ? "var(--neu-surface)" : "transparent",
                    color: trendMode === "bar" ? "var(--neu-text-primary)" : "var(--neu-text-secondary)",
                  }}
                >
                  Bar
                </button>
              </div>
            </div>
          </div>

          <div style={{ height: "240px", position: "relative" }}>
            {trendMode === "area" ? (
              <Line data={trendLineData} options={trendOptions} />
            ) : (
              <Bar data={trendBarData} options={trendOptions} />
            )}
          </div>
        </div>

        {/* Chart 2: Order Status & Revenue Pipeline (Chart.js Doughnut) */}
        <div className="neu-card" style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <PieChart size={17} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                  Revenue by Order Status
                </h2>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                Stage-wise total amount &amp; order share
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="neu-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontSize: "12px",
                padding: "5px 10px",
                textDecoration: "none",
                color: "var(--neu-gold)",
                fontWeight: 600,
              }}
            >
              <span>Orders</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {statusBreakdown.list.length === 0 ? (
            <div
              className="neu-inset"
              style={{
                flex: 1,
                minHeight: "220px",
                borderRadius: "12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--neu-text-muted)",
                fontSize: "13px",
                gap: "8px",
              }}
            >
              <ShoppingBag size={24} />
              <span>No orders placed yet</span>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap", flex: 1 }}>
              <div style={{ position: "relative", width: "175px", height: "175px", margin: "0 auto", flexShrink: 0 }}>
                <Doughnut data={statusDoughnutData} options={statusDoughnutOptions} />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "none",
                    textAlign: "center",
                    padding: "20px",
                  }}
                >
                  <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--neu-text-muted)", textTransform: "uppercase" }}>
                    Total Orders
                  </span>
                  <span style={{ fontSize: "15px", fontWeight: 800, color: "var(--neu-text-primary)", marginTop: "2px" }}>
                    {formatCompactINR(statusBreakdown.totalAmount)}
                  </span>
                  <span style={{ fontSize: "11px", color: "var(--neu-text-secondary)" }}>
                    {statusBreakdown.totalCount} total
                  </span>
                </div>
              </div>

              <div style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: "8px" }}>
                {statusBreakdown.list.map((slice) => (
                  <div
                    key={slice.status}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "6px 10px",
                      borderRadius: "8px",
                      backgroundColor: "var(--neu-inset-bg)",
                      border: "1px solid var(--neu-border)",
                      fontSize: "12px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                      <span
                        style={{
                          width: "9px",
                          height: "9px",
                          borderRadius: "50%",
                          backgroundColor: slice.color,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          color: "var(--neu-text-primary)",
                          fontWeight: 600,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {slice.label}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                      <span style={{ color: "var(--neu-text-muted)", fontSize: "11px" }}>({slice.count})</span>
                      <span style={{ color: "var(--neu-text-primary)", fontWeight: 700 }}>{formatINR(slice.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* 3. ROW 2: CATEGORY COMPARISON + PRICE SEGMENT CHART              */}
      {/* ================================================================ */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Chart 3: Category Revenue & Inventory (Chart.js Horizontal Bar) */}
        <div className="neu-card" style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <BarChart3 size={17} color="#22c55e" />
                <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                  Category Revenue &amp; Inventory
                </h2>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                {categoryMetric === "revenue"
                  ? `Sales revenue vs catalog valuation (${formatINR(categoryStats.totalSales)} sold)`
                  : `In-stock vs sold-out pieces across ${products.length} items`}
              </p>
            </div>

            <div className="neu-inset" style={{ display: "inline-flex", padding: "3px", borderRadius: "8px", gap: "2px" }}>
              <button
                type="button"
                onClick={() => setCategoryMetric("revenue")}
                style={{
                  padding: "4px 10px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: categoryMetric === "revenue" ? "var(--neu-gold)" : "transparent",
                  color: categoryMetric === "revenue" ? "#ffffff" : "var(--neu-text-secondary)",
                }}
              >
                Revenue (₹)
              </button>
              <button
                type="button"
                onClick={() => setCategoryMetric("inventory")}
                style={{
                  padding: "4px 10px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: categoryMetric === "inventory" ? "var(--neu-surface)" : "transparent",
                  color: categoryMetric === "inventory" ? "var(--neu-text-primary)" : "var(--neu-text-secondary)",
                }}
              >
                Stock Split
              </button>
            </div>
          </div>

          <div style={{ height: `${Math.max(230, categoryStats.list.length * 42)}px`, position: "relative" }}>
            <Bar data={categoryBarData} options={categoryBarOptions} />
          </div>
        </div>

        {/* Chart 4: Price Segment Distribution (Chart.js Column / PolarArea Toggle) */}
        <div className="neu-card" style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Layers size={17} color="#a855f7" />
                <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                  Price Segment Breakdown
                </h2>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                Total amount &amp; sales distribution by price tier
              </p>
            </div>

            <div className="neu-inset" style={{ display: "inline-flex", padding: "3px", borderRadius: "8px", gap: "2px" }}>
              <button
                type="button"
                onClick={() => setTierMode("bar")}
                style={{
                  padding: "4px 9px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: tierMode === "bar" ? "var(--neu-surface)" : "transparent",
                  color: tierMode === "bar" ? "var(--neu-text-primary)" : "var(--neu-text-secondary)",
                }}
              >
                Columns
              </button>
              <button
                type="button"
                onClick={() => setTierMode("polar")}
                style={{
                  padding: "4px 9px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: tierMode === "polar" ? "var(--neu-gold)" : "transparent",
                  color: tierMode === "polar" ? "#ffffff" : "var(--neu-text-secondary)",
                }}
              >
                Polar Area
              </button>
            </div>
          </div>

          <div style={{ height: "250px", position: "relative" }}>
            {tierMode === "bar" ? (
              <Bar data={tierBarData} options={tierBarOptions} />
            ) : (
              <PolarArea data={tierPolarData} options={tierPolarOptions} />
            )}
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 4. RECENT BESPOKE ORDERS SUMMARY STRIP                           */}
      {/* ================================================================ */}
      <div className="neu-card" style={{ padding: "22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h2 style={{ fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)", margin: 0 }}>
              Recent Bespoke Orders &amp; Revenue Log
            </h2>
            <p style={{ fontSize: "12px", color: "var(--neu-text-secondary)", margin: "3px 0 0 0" }}>
              Latest inquiries &amp; confirmed transactions with individual total amounts
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="neu-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "12px",
              color: "var(--neu-gold)",
              textDecoration: "none",
              fontWeight: 600,
              padding: "6px 12px",
            }}
          >
            <span>Manage All Orders</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div
            className="neu-inset"
            style={{ padding: "24px", borderRadius: "10px", textAlign: "center", color: "var(--neu-text-muted)", fontSize: "13px" }}
          >
            No orders placed yet. As soon as customers submit WhatsApp or checkout orders, they will show up here with live revenue charts.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
            {recentOrders.map((order) => {
              const meta = STATUS_META[order.status] || { label: order.status, color: "var(--neu-text-secondary)" };
              return (
                <div
                  key={order.id}
                  className="neu-inset"
                  style={{
                    padding: "12px 14px",
                    borderRadius: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--neu-gold)", fontFamily: "monospace" }}>
                        #{order.orderNumber}
                      </span>
                      <span style={{ fontSize: "10px", fontWeight: 700, color: meta.color }}>
                        • {meta.label}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 600,
                        color: "var(--neu-text-primary)",
                        marginTop: "3px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {order.customerName}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                      {order.items.length} {order.items.length === 1 ? "piece" : "pieces"}
                      {order.city ? ` • ${order.city}` : ""}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: "15px", fontWeight: 800, color: "var(--neu-text-primary)" }}>
                      {formatINR(order.totalAmount)}
                    </div>
                    <div style={{ fontSize: "10px", color: "var(--neu-text-muted)", marginTop: "2px" }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

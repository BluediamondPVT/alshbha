import ClientShell from "@/components/ClientShell";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SessionProviderWrapper>
      <ClientShell>{children}</ClientShell>
    </SessionProviderWrapper>
  );
}

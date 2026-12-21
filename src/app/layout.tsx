import type { Metadata } from "next";
import "./globals.css";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { COMPLIANCE_CONFIG } from "@/config/compliance";
import { StoreProvider } from "@/context/StoreContext";
import { getCurrentUser } from "@/lib/auth";
import { getAllProducts } from "@/lib/store";

export const metadata: Metadata = {
  title: `${COMPLIANCE_CONFIG.brandName} | CDSCO-Verified Medical Devices & Orthopaedic Store`,
  description: COMPLIANCE_CONFIG.tagline,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [products, currentUser] = await Promise.all([
    getAllProducts(),
    getCurrentUser(),
  ]);

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        <StoreProvider initialUser={currentUser}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer products={products} />
        </StoreProvider>
      </body>
    </html>
  );
}

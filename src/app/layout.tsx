import type { Metadata } from "next";
import "win95ui/styles.css";
import "./globals.css";
import { ThemeProvider } from "@/ui/win95";

export const metadata: Metadata = {
  title: "Firestore SQL",
  description: "Cliente tipo DataGrip para Firestore con SQL en español",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>
        <ThemeProvider className="w95-root">{children}</ThemeProvider>
      </body>
    </html>
  );
}

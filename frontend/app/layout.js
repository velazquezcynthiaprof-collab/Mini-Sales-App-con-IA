import "./globals.css";

export const metadata = {
  title: "Sales Management",
  description: "Minimal sales management frontend"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}


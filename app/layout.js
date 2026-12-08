/* =====================================================================
   ROOT LAYOUT — Shades Skin & Hair Care - Malviya Nagar (Jaipur)
   ===================================================================== */

export const metadata = {
  title: "Shades Skin & Hair Care | AI Review Generator",
  description:
    "Share your experience with Shades Skin & Hair Care at Crystal Court Mall, Malviya Nagar, Jaipur — haircuts & styling, keratin, hair botox, nanoplastia, L'Oreal hair spa, balayage, bridal & party makeup, facials, body spa and nail extensions since 2000.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#fdf6f7",
        }}
      >
        {children}
      </body>
    </html>
  );
}

"use client";
import localFont from "next/font/local";
import "./globals.css";
import { Provider } from "react-redux";
import store from "../redux/store";

const jost = localFont({ src: "./fonts/jost.woff2", weight: "100 900", variable: "--font-jost" });
const franklin = localFont({
  src: "./fonts/libre-franklin.woff2",
  weight: "100 900",
  variable: "--font-franklin",
});

export default function RootLayout({ children }) {
  return (
    <Provider store={store}>
    <html lang="en" className={`${jost.variable} ${franklin.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
    </Provider>
  );
}

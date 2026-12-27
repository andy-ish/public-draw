import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "翻牌抽奖",
  description: "选一张牌，翻开你的幸运号码。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

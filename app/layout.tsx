import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Background Remover - 一键去除图片背景",
  description: "免费在线图片去背景工具，上传图片即刻得到透明背景 PNG，无需注册，图片不存储。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

export const runtime = "edge";

import { NextRequest, NextResponse } from "next/server";

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  const apiKey = process.env.REMOVE_BG_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "服务未配置，请联系管理员" }, { status: 500 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const file = formData.get("image") as File | null;
  if (!file) {
    return NextResponse.json({ error: "请上传图片" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "仅支持 JPG、PNG、WEBP 格式" }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "图片大小不能超过 10MB" }, { status: 400 });
  }

  const body = new FormData();
  body.append("image_file", file);
  body.append("size", "auto");

  const res = await fetch("https://api.remove.bg/v1.0/removebg", {
    method: "POST",
    headers: { "X-Api-Key": apiKey },
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("remove.bg error:", res.status, text);
    if (res.status === 402) {
      return NextResponse.json({ error: "API 额度已用完" }, { status: 402 });
    }
    return NextResponse.json({ error: "去背景处理失败，请稍后重试" }, { status: 500 });
  }

  const png = await res.arrayBuffer();
  return new NextResponse(png, {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": 'attachment; filename="removed-bg.png"',
      "Cache-Control": "no-store",
    },
  });
}

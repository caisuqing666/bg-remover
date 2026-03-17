"use client";

import { useRef, useState, useCallback } from "react";

type Status = "idle" | "uploading" | "processing" | "done" | "error";

export default function Home() {
  const [status, setStatus] = useState<Status>("idle");
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setOriginalUrl(null);
    setResultUrl(null);
    setErrorMsg("");
    setStatus("idle");
  };

  const processFile = useCallback(async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMsg("仅支持 JPG、PNG、WEBP 格式");
      setStatus("error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("图片大小不能超过 10MB");
      setStatus("error");
      return;
    }
    setOriginalUrl(URL.createObjectURL(file));
    setStatus("processing");
    const form = new FormData();
    form.append("image", file);
    try {
      const res = await fetch("/api/remove-bg", { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "处理失败");
      }
      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
      setStatus("done");
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "处理失败，请重试");
      setStatus("error");
    }
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const download = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = "removed-bg.png";
    a.click();
  };

  const S = {
    page: { minHeight: "100vh", display: "flex", flexDirection: "column" as const, background: "#f9fafb", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
    header: { background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "1rem 1.5rem" },
    headerInner: { maxWidth: "56rem", margin: "0 auto", display: "flex", alignItems: "center", gap: "0.75rem" },
    logo: { width: "2rem", height: "2rem", background: "#2563eb", borderRadius: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center" },
    main: { flex: 1, maxWidth: "56rem", margin: "0 auto", width: "100%", padding: "3rem 1.5rem", boxSizing: "border-box" as const },
    card: { background: "#fff", borderRadius: "1rem", padding: "4rem 2rem", textAlign: "center" as const, border: "1px solid #e5e7eb" },
    footer: { textAlign: "center" as const, padding: "1.5rem", fontSize: "0.875rem", color: "#9ca3af" },
  };

  return (
    <div style={S.page}>
      <header style={S.header}>
        <div style={S.headerInner}>
          <div style={S.logo}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="white">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#111827", margin: 0 }}>Background Remover</h1>
            <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: 0 }}>一键去除图片背景，免费使用</p>
          </div>
        </div>
      </header>

      <main style={S.main}>
        {/* 上传区 */}
        {status === "idle" && (
          <>
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              style={{ border: `2px dashed ${dragging ? "#2563eb" : "#d1d5db"}`, borderRadius: "1rem", padding: "4rem 2rem", textAlign: "center", cursor: "pointer", background: dragging ? "#eff6ff" : "#fff", transition: "all 0.2s" }}
            >
              <div style={{ width: "4rem", height: "4rem", background: "#eff6ff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="#3b82f6">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p style={{ fontSize: "1.25rem", fontWeight: 600, color: "#1f2937", marginBottom: "0.5rem" }}>拖拽图片到这里</p>
              <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>或者点击选择文件</p>
              <button style={{ background: "#2563eb", color: "#fff", padding: "0.75rem 2rem", borderRadius: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer", fontSize: "1rem" }}>
                选择图片
              </button>
              <p style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: "1rem" }}>支持 JPG、PNG、WEBP · 最大 10MB</p>
              <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={onFileChange} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem", marginTop: "3rem" }}>
              {[
                { icon: "⚡", title: "极速处理", desc: "通常 5 秒内完成" },
                { icon: "🔒", title: "隐私安全", desc: "图片处理完即删除，不落库" },
                { icon: "🆓", title: "免费使用", desc: "无需注册，直接上传" },
              ].map((item) => (
                <div key={item.title} style={{ background: "#fff", borderRadius: "1rem", padding: "1.5rem", textAlign: "center", border: "1px solid #f3f4f6" }}>
                  <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>{item.icon}</div>
                  <p style={{ fontWeight: 600, color: "#1f2937", marginBottom: "0.25rem" }}>{item.title}</p>
                  <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 处理中 */}
        {status === "processing" && (
          <div style={S.card}>
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
            <div style={{ width: "4rem", height: "4rem", margin: "0 auto 1.5rem", animation: "spin 1s linear infinite" }}>
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="#dbeafe" strokeWidth="6" />
                <circle cx="32" cy="32" r="28" fill="none" stroke="#2563eb" strokeWidth="6" strokeDasharray="44 132" strokeLinecap="round" />
              </svg>
            </div>
            <p style={{ fontSize: "1.25rem", fontWeight: 600, color: "#1f2937", marginBottom: "0.5rem" }}>AI 正在去除背景...</p>
            <p style={{ color: "#6b7280" }}>通常需要 3–8 秒，请稍候</p>
          </div>
        )}

        {/* 结果 */}
        {status === "done" && originalUrl && resultUrl && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
              {[
                { label: "原图", src: originalUrl, bg: "#fff" },
                { label: "去背景结果", src: resultUrl, bg: "repeating-conic-gradient(#e5e7eb 0% 25%,#fff 0% 50%) 0 0/16px 16px" },
              ].map(({ label, src, bg }) => (
                <div key={label} style={{ background: "#fff", borderRadius: "1rem", overflow: "hidden", border: "1px solid #e5e7eb" }}>
                  <div style={{ padding: "0.75rem 1rem", borderBottom: "1px solid #f3f4f6" }}>
                    <span style={{ fontSize: "0.875rem", fontWeight: 500, color: "#6b7280" }}>{label}</span>
                  </div>
                  <div style={{ padding: "1rem", background: bg }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={label} style={{ width: "100%", height: "16rem", objectFit: "contain", display: "block" }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <button onClick={download} style={{ background: "#2563eb", color: "#fff", padding: "0.75rem 2rem", borderRadius: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer", fontSize: "1rem" }}>
                ↓ 下载 PNG
              </button>
              <button onClick={reset} style={{ background: "#f3f4f6", color: "#374151", padding: "0.75rem 2rem", borderRadius: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer", fontSize: "1rem" }}>
                再试一张
              </button>
            </div>
          </div>
        )}

        {/* 错误 */}
        {status === "error" && (
          <div style={{ ...S.card, border: "1px solid #fee2e2" }}>
            <div style={{ width: "4rem", height: "4rem", background: "#fef2f2", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
              <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="#ef4444">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p style={{ fontSize: "1.25rem", fontWeight: 600, color: "#b91c1c", marginBottom: "0.5rem" }}>处理失败</p>
            <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>{errorMsg}</p>
            <button onClick={reset} style={{ background: "#2563eb", color: "#fff", padding: "0.75rem 2rem", borderRadius: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer", fontSize: "1rem" }}>
              重新上传
            </button>
          </div>
        )}
      </main>

      <footer style={S.footer}>
        图片仅用于处理，处理完即销毁，不存储任何数据
      </footer>
    </div>
  );
}

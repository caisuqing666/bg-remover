# Image Background Remover · MVP 需求文档

**版本**：v1.0
**日期**：2026-03-17
**部署目标**：Cloudflare Pages

---

## 一、产品定位

一键去除图片背景的免费在线工具。用户上传图片，5秒内得到透明背景的 PNG，无需注册、无需下载软件。

**目标用户**：电商卖家、设计师、小红书/自媒体创作者、普通用户
**核心价值**：快、准、免费、无隐私风险（图片不落库）

---

## 二、MVP 功能范围

### 必须有（P0）

| 功能 | 说明 |
|------|------|
| 图片上传 | 支持拖拽 + 点击选择，格式：JPG / PNG / WEBP，大小 ≤ 10MB |
| 去背景处理 | 调用 Remove.bg API，服务端处理，结果为透明 PNG |
| 结果预览 | 左右对比（原图 / 去背景图），棋盘格背景显示透明区域 |
| 下载结果 | 一键下载透明 PNG |
| 处理状态 | 上传中 / 处理中 / 完成 / 失败，全程有状态反馈 |
| 错误提示 | 文件格式错误、超大、API 失败，给出明确提示 |

### 不做（MVP 范围外）

- 用户登录 / 会员体系
- 图片存储（处理完即丢弃，不落数据库）
- 批量处理
- 背景替换（只做去背景）
- 历史记录

---

## 三、页面结构

### 首页（唯一页面，单页应用）

```
[Header] Logo + 产品名 + 一句话介绍

[上传区]
  - 默认状态：拖拽区域 + 选择文件按钮
  - 上传中：进度提示
  - 处理中：加载动画 + "AI 正在处理..."
  - 完成：左右对比图 + 下载按钮 + 「再试一张」

[Footer] 简单说明：图片不存储，处理完即删除
```

---

## 四、技术架构

```
用户浏览器
    │
    │ POST /api/remove-bg（FormData: image）
    ▼
Cloudflare Pages Function（Edge Runtime）
    │
    │ POST https://api.remove.bg/v1.0/removebg
    ▼
Remove.bg API
    │
    │ 返回透明 PNG（二进制流）
    ▼
Cloudflare Pages Function
    │
    │ 返回 image/png
    ▼
用户浏览器（直接渲染 + 提供下载）
```

**关键设计原则**：
- 图片只在内存中流转，不写磁盘，不存数据库
- 前端不直接调 Remove.bg（保护 API Key）
- API Key 通过 Cloudflare 环境变量注入

---

## 五、API 设计

### `POST /api/remove-bg`

**请求**：
```
Content-Type: multipart/form-data
Body: image（File）
```

**响应**：
- 成功：`Content-Type: image/png`，二进制 PNG 数据
- 失败：`Content-Type: application/json`，`{ error: "错误说明" }`

**限制**：
- 单文件 ≤ 10MB
- 仅接受 image/jpeg、image/png、image/webp

---

## 六、UI 设计要求

- 风格：简洁、现代、白底为主
- 核心交互：拖拽上传体验流畅
- 移动端：响应式，手机可用
- 颜色：主色蓝色（#2563EB），强调去背景效果展示

---

## 七、环境变量

| 变量名 | 说明 | 在哪里配置 |
|--------|------|-----------|
| `REMOVE_BG_API_KEY` | Remove.bg API Key | Cloudflare Pages → Settings → Environment Variables |

---

## 八、部署配置

| 项目 | 配置 |
|------|------|
| 平台 | Cloudflare Pages |
| 构建命令 | `npx @cloudflare/next-on-pages` |
| 输出目录 | `.vercel/output/static` |
| Node 版本 | 20.x |

---

## 九、MVP 验收标准

- [ ] 上传 JPG/PNG/WEBP，5 秒内返回去背景结果
- [ ] 结果图透明背景正确，主体完整
- [ ] 下载的 PNG 文件可在 PS / 手机相册正常打开
- [ ] 文件超大（>10MB）给出明确提示
- [ ] 手机浏览器可正常使用
- [ ] API Key 不暴露在前端代码中
- [ ] Cloudflare 构建成功，线上可访问

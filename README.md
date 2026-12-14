# web-viewer-slim

一个简单、快速、只读的在线文件查看器。所有文件都在浏览器本地解析和渲染，**不上传服务器**，打开即看。

**在线体验：<https://web-viewer-slim.vercel.app/>**

![白天模式](docs/preview-light.png)

![黑夜模式](docs/preview-dark.png)

## 功能

- **多格式预览**：Word、Excel、PPT、PDF、图片、文本 / Markdown / 代码、HTML 等
- **纯本地处理**：文件只在当前浏览器中解析，不经过任何后端
- **多种打开方式**：点击顶部文件名选择本地文件、拖拽文件到页面、粘贴远程文件链接
- **最近打开**：本地文件记录保存在 IndexedDB（最多 8 条，单文件不超过 20MB），一键重新打开
- **文档搜索**：`Ctrl / Cmd + F` 或右侧搜索按钮，支持上一个 / 下一个结果与高亮
- **缩放控制**：放大、缩小、重置、适配页面
- **白天 / 黑夜主题**：可手动切换，也可跟随系统
- **悬浮工具栏**：顶部文件名栏、右侧操作栏、底部缩放栏，半透明绿色调，在黑色和白色文档上都清晰可见；顶部栏随滚动上滑显示、下滑隐藏
- **下载原文件**：一键保存当前文件
- **响应式布局**：适配桌面与窄窗口

## 支持的格式

| 类型 | 扩展名 |
| --- | --- |
| Office 文档 | `doc` `docx` `xls` `xlsx` `csv` `ppt` `pptx` |
| PDF | `pdf` |
| 文本 / 代码 | `txt` `md` `json` `xml` `yaml` `js` `ts` `py` `go` `java` `sql` `html` `css` 等 |
| 图片 | `png` `jpg` `jpeg` `gif` `webp` `svg` `avif` |

## 使用方法

1. 打开页面后默认显示内置的使用说明示例
2. 点击顶部文件名区域选择本地文件，或直接把文件拖到页面任意位置
3. 点击顶部「粘贴链接」输入远程文件地址进行预览
4. 点击顶部「最近打开」回到之前在本机查看过的文件
5. 右侧栏：搜索、示例、切换主题、下载原文件
6. 右下角：缩小、重置缩放、放大、适配页面

## 本地开发

```bash
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # 类型检查并构建到 dist/
npm run preview  # 预览构建结果
```

> 本地 dev 运行期间不要同时执行 `npm run build`：`prebuild` 会清理 `public/` 下由 Vite 插件生成的渲染器资源，而构建产物只写入 `dist/`，会影响正在运行的 dev server。需要时重启 `npm run dev` 即可恢复。

## 技术栈

- [Vite 8](https://vite.dev/) + [React 19](https://react.dev/) + TypeScript
- [`@file-viewer/react`](https://www.npmjs.com/package/@file-viewer/react) 3.4.0（Word / PDF / 表格 / PPTX / 文本 / 图片渲染器）
- 纯静态部署，无后端服务

## 目录结构

```text
src/
  App.tsx        主界面与交互逻辑（打开文件、链接、最近记录、搜索、缩放、主题、滚动显隐）
  styles.css     全局样式（主题变量、悬浮控件、搜索弹窗、提示气泡等）
  sample.ts      内置 Markdown 示例文档
  recent.ts      IndexedDB 最近打开记录
  stubs/         精简打包用的占位模块（heic2any、prettier）
public/
  favicon.svg    站点图标
  vercel.json    静态资源响应头配置（wasm MIME、缓存策略）
docs/            README 截图
```

## 隐私

- 本地打开的文件只在当前浏览器中读取和渲染，不会上传
- 「最近打开」使用 IndexedDB 保存在本机浏览器内，可逐条移除或一键清空
- 「粘贴链接」会直接从填写的地址拉取文件，请确保链接可跨域访问

## 开源协议

本项目自身代码基于 [MIT License](LICENSE) 开源。

文档渲染使用了 [`@file-viewer/react`](https://www.npmjs.com/package/@file-viewer/react) 等 Apache-2.0 开源组件，相关声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

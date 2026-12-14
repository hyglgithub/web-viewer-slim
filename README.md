# web-viewer-slim

一个精简的只读文件查看器：在浏览器本地预览 Office、PDF、图片、文本与 HTML 文件，文件不上传服务器。

线上地址：https://web-viewer-slim.vercel.app/

## 开发

```bash
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # 输出到 dist/
npm run preview  # 预览构建结果
```

> 本地 dev 运行期间不要同时执行 `npm run build`：`prebuild` 会清理 `public/` 下由 Vite 插件生成的渲染器资源，构建只写入 `dist/`，会影响正在运行的 dev server。需要时重启 `npm run dev` 即可恢复。

## 技术栈

- Vite 8 + React 19 + TypeScript
- [`@file-viewer/react`](https://www.npmjs.com/package/@file-viewer/react) 3.4.0（Word / PDF / 表格 / PPTX / 文本 / 图片渲染器）
- 纯静态部署（Vercel）

# 第三方组件声明 / Third-Party Notices

本项目（web-viewer-slim）自身代码以 **MIT** 协议发布，见 [LICENSE](LICENSE)。

产品的文档渲染能力基于开源项目 [flyfish-dev/file-viewer](https://github.com/flyfish-dev/file-viewer)（源码协议为 **Apache-2.0**）的 npm 包，未修改其源码。构建产物中分发的 `@file-viewer/*` 包及其协议如下：

| 包 | 版本 | 协议 |
| --- | --- | --- |
| `@file-viewer/react` | 3.4.0 | Apache-2.0 |
| `@file-viewer/core` | 3.4.0 | Apache-2.0 |
| `@file-viewer/capability-pdf-identity-repair` | 3.4.0 | Apache-2.0 |
| `@file-viewer/capability-pptx-charts` | 3.4.0 | Apache-2.0 |
| `@file-viewer/renderer-word` | 3.4.0 | Apache-2.0 |
| `@file-viewer/renderer-pdf` | 3.4.0 | Apache-2.0 |
| `@file-viewer/renderer-spreadsheet` | 3.4.0 | Apache-2.0 |
| `@file-viewer/renderer-pptx` | 3.4.0 | Apache-2.0 |
| `@file-viewer/renderer-text` | 3.4.0 | Apache-2.0 |
| `@file-viewer/renderer-image` | 3.4.0 | Apache-2.0 |
| `@file-viewer/docx` | 0.3.44 | Apache-2.0 |
| `@file-viewer/doc` | 3.4.0 | MIT |
| `@file-viewer/vite-plugin` | 3.4.0 | Apache-2.0 |

Apache-2.0 协议全文见 [licenses/Apache-2.0.txt](licenses/Apache-2.0.txt)。

各 `@file-viewer/*` 包的完整版权声明与内嵌第三方组件声明随 npm 包提供，例如：

- `node_modules/@file-viewer/renderer-image/THIRD_PARTY_NOTICES.md`
- `node_modules/@file-viewer/renderer-pdf/THIRD_PARTY_NOTICES.md`
- `node_modules/@file-viewer/renderer-spreadsheet/THIRD_PARTY_NOTICES.md`
- `node_modules/@file-viewer/renderer-text/licenses/`
- `node_modules/@file-viewer/docx/dist/THIRD_PARTY_NOTICES.txt`
- 每个包的 `LICENSE` 文件

上游项目中 CAD（DWG/DWF/DWFX）运行时 `@flyfish-dev/cad-viewer` / `dwf-viewer` 使用 AGPL-3.0-only，**本项目未引入任何 CAD 渲染器与相关包**。

其余传递依赖（React、pdf.js、docx-preview、styled-exceljs、marked、DOMPurify、highlight.js、d3 等）分别使用 MIT、Apache-2.0、BSD、ISC、MPL-2.0 等宽松协议，具体以各包 `node_modules/<package>/LICENSE` 为准。

本项目与 flyfish-dev / File Viewer 官方无关联，未使用其商标暗示背书。

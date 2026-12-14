const CONTENT = `# File Viewer 精简版

这是一个完全在浏览器本地运行的只读文件查看器。文件不会上传到服务器，打开即看。

## 支持的格式

- Office：doc / docx / xls / xlsx / pptx / csv
- 文档：pdf / txt / md / json / xml / yaml
- 图片：png / jpg / gif / webp / svg / avif
- 代码：js / ts / py / go / java / sql / html / css 等

## 使用方法

1. 点击顶部文件名区域，选择本地文件。
2. 或者把文件直接拖到页面任意位置。
3. 点击「粘贴链接」可以预览一个远程文件地址。
4. 点击「最近打开」可以回到之前在本机看过的文件。
5. 右侧放大镜或 Ctrl / Cmd + F 可以在当前文档中搜索。

## 关于隐私

文件只在当前浏览器中打开。除了「最近打开」会使用 IndexedDB 保存在本机浏览器里，其他内容都不会上传。

## 当前示例

你正在查看的就是这个内置的 Markdown 示例。可以随时通过右侧栏的「示例」按钮回到这里，或者打开你自己的文件。
`

export const SAMPLE_FILE = new File([CONTENT], '使用说明.md', {
  type: 'text/markdown',
  lastModified: 1735689600000
})

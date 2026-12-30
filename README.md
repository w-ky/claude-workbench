# Claude 工作台 · Personal Desk

> 把重复的交付，变成一次点击。

一个为数字商品发货场景准备的个人工作台：把常用发货话术、链接、提取码、安装步骤和图片说明集中在一页，**一键复制、快速查看详情**。纯静态站点，无框架、无构建步骤、无外部 CDN 依赖，部署在 GitHub Pages，手机和电脑自动适配。

**在线访问：** <https://w-ky.github.io/claude-workbench/>

## 预览

| 桌面端 | 详情抽屉 |
| --- | --- |
| ![桌面端预览](docs/preview-desktop.png) | ![详情抽屉预览](docs/preview-detail.png) |

<p align="center">
  <img src="docs/preview-mobile.png" width="320" alt="手机端预览">
</p>

## 功能

- **四类发货备忘，12 条示例内容**：漫画发货、影视播放器发货、视频极速下载发货、电子书代找，每类 3 条。
- **快速复制**
  - 卡片上直接「复制话术」，整段发货话术一键写入剪贴板。
  - 卡片上快捷复制链接、提取码 / 口令等关键字段。
  - 详情里支持复制全文、复制单项、复制全部关键信息、复制在线链接。
  - 复制后按钮变为「已复制」并出现 Toast 提示；今日复制次数、最近复制记录同步更新。
- **查看详情**
  - 右侧抽屉（手机端为全屏）展示：发货话术全文、关键信息、操作步骤、在线链接卡片、图片描述、备注。
  - 每条详情有独立深链，例如 `#memo/comic-01`，可直接分享或收藏。
- **查找与整理**
  - 实时搜索标题、简介、标签、话术、字段值与详情文字，并高亮匹配片段；按 `/` 或 `Ctrl/⌘ + K` 聚焦搜索框。
  - 按分类或「常用」筛选；星标可随时切换，自动保存在当前浏览器。
  - 最近复制记录保留最近 6 条（侧栏显示 3 条，手机端横向显示 4 条）。
- **响应式与可访问性**
  - 桌面端为侧栏 + 双列 / 三列卡片；≤1080px 自动切换为顶部栏 + 横向分类；≤720px 为单列卡片 + 全屏详情。
  - 语义化标签、`aria` 状态、焦点管理、`Esc` 关闭抽屉、`prefers-reduced-motion` 降低动效。
- **零外部依赖**：字体使用系统字体栈，图标全部为内联 SVG，无外部请求，可离线使用。

## 目录结构

```text
.
├── code/                        # 站点源码（GitHub Pages 发布的目录）
│   ├── index.html               # 页面结构 + 内联 SVG 图标库
│   ├── styles.css               # 设计系统、布局、响应式与动效
│   ├── data.js                  # 全部备忘录内容（日常只需改这里）
│   ├── app.js                   # 筛选、搜索、复制、抽屉、本地存储
│   ├── favicon.svg              # 站点图标
│   └── og-cover.jpg             # 社交分享封面（1200×630）
├── docs/                        # README 使用的预览截图
├── .github/workflows/pages.yml  # 自动发布 code/ 到 GitHub Pages
├── README.md
└── .gitignore
```

## 本地预览

站点不需要安装依赖或构建。在仓库根目录执行：

```bash
cd code
python3 -m http.server 4173
```

然后打开 <http://127.0.0.1:4173/>。使用本地 HTTP 服务可以正常验证剪贴板 API；如果直接双击 `index.html` 用 `file://` 打开，复制会走兼容降级逻辑，部分浏览器可能限制剪贴板。

## 修改内容

所有备忘录都在 [`code/data.js`](code/data.js)，修改后刷新页面即可生效。文件顶部有字段说明，核心结构如下：

```js
{
  id: 'comic-01',              // 唯一标识，用于收藏与 #memo/<id> 深链
  category: 'comic',           // comic / player / video / ebook
  title: '漫画合集 · 网盘自动发货',
  summary: '一句话简介',
  tags: ['自动发货', '高频'],
  starred: true,               // 是否默认出现在「常用」
  updatedAt: '2026-12-30',
  message: `……发货话术全文……`,   // 「复制话术」复制的就是这段文本
  fields: [                    // 关键信息，卡片会优先展示链接 + 提取码
    { label: '网盘链接', value: 'https://example.com/pan/comic-01', type: 'link' },
    { label: '提取码', value: 'C8K2', type: 'code' }
  ],
  details: [                   // 详情说明：text / steps / link / image 四种类型
    { type: 'image', heading: '图片描述 · 网盘分享页', caption: '图 1｜网盘分享页', description: '……' }
  ],
  note: '底部备注'
}
```

> 仓库内的链接统一使用 `example.com` 作为演示占位，提取码、激活码、邮箱均为示例数据。上线或正式使用前，请替换成你自己的真实链接与内容。

## 部署到 GitHub Pages

仓库已配置 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)，不需要构建：

1. 推送到 `main` 分支（`code/` 或工作流文件有变更时自动触发），或在 Actions 页面手动运行 **Deploy to GitHub Pages**。
2. 工作流使用官方 `actions/configure-pages`、`actions/upload-pages-artifact`、`actions/deploy-pages`，上传 `code/` 目录并部署。
3. 仓库 **Settings → Pages → Build and deployment** 的 Source 应为 **GitHub Actions**。
4. 部署完成后访问：<https://w-ky.github.io/claude-workbench/>。

## 数据与兼容性说明

- 收藏、最近复制、今日复制次数保存在浏览器 `localStorage`（键名前缀 `claude-desk.v1.`），不会上传到任何服务器；更换设备或清除站点数据后会重置为默认状态。
- 页面没有后端、没有统计脚本，也不加载外部字体或图片。
- 剪贴板优先使用 `navigator.clipboard.writeText`（需要 HTTPS 或 localhost），失败时降级为 `document.execCommand('copy')`。
- 已在 Chrome / 1440、1280、1024、768、390、360、320 像素宽度下验证布局、复制、搜索、筛选、收藏、深链与抽屉交互。
- 示例内容仅用于演示工作台的信息组织方式；实际发货请遵守平台规则与版权要求。

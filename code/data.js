/*
 * Claude 工作台 · 内容数据
 * ------------------------------------------------------------------
 * 这是站点唯一需要日常维护的文件。修改后刷新页面即可生效。
 *
 * memo 字段说明：
 *   id          唯一标识，用于收藏、最近复制与详情链接（#memo/<id>）
 *   category    对应 categories 里的 id
 *   title       标题
 *   summary     一句话简介
 *   tags        标签数组
 *   starred     是否默认出现在「常用」
 *   updatedAt   最后更新日期，格式 YYYY-MM-DD
 *   message     发货话术全文，「复制话术」复制的就是这段文本
 *   fields      关键信息：[{ label, value, type: 'link' | 'code' | 'text' }]
 *   details     详情说明：
 *                 { type: 'text',  heading, body }
 *                 { type: 'steps', heading, items: [] }
 *                 { type: 'link',  heading, url, note }
 *                 { type: 'image', heading, caption, description }
 *   note        底部备注
 *
 * 说明：以下链接统一使用 example.com 作为演示占位，提取码与激活码均为示例，
 * 上线前请替换为你自己的真实地址与内容。
 */
(function () {
  'use strict';

  window.WORKBENCH_DATA = {
    meta: {
      title: 'Claude 工作台',
      tagline: '把重复的交付，变成一次点击。',
      version: '1.0.0',
      updatedAt: '2026-12-30'
    },

    categories: [
      {
        id: 'comic',
        name: '漫画发货',
        short: '漫画',
        icon: 'book',
        color: '#B55432',
        tint: '#F6E5DB',
        soft: '#FBF3EE',
        desc: '合集、补链与在线阅读'
      },
      {
        id: 'player',
        name: '影视播放器发货',
        short: '播放器',
        icon: 'play',
        color: '#35645B',
        tint: '#E0ECE8',
        soft: '#F2F7F5',
        desc: '安装包、激活码与手机端配置'
      },
      {
        id: 'video',
        name: '视频极速下载发货',
        short: '下载',
        icon: 'download',
        color: '#7E5F33',
        tint: '#F0E7D5',
        soft: '#FAF5EC',
        desc: '桌面端、口令与批量任务'
      },
      {
        id: 'ebook',
        name: '电子书代找',
        short: '电子书',
        icon: 'bookopen',
        color: '#5D4D86',
        tint: '#E9E4F3',
        soft: '#F5F2FA',
        desc: '找书、替代方案与下单确认'
      }
    ],

    memos: [
      /* ------------------------------ 漫画发货 ------------------------------ */
      {
        id: 'comic-01',
        category: 'comic',
        title: '漫画合集 · 网盘自动发货',
        summary: '高清合集 + 番外，买家拍下后直接发送。含网盘链接、提取码与解压说明。',
        tags: ['自动发货', '高频'],
        starred: true,
        updatedAt: '2026-12-30',
        message: `您好，您订购的漫画合集已经整理好了，请查收：

资源名称：《深夜食堂》全 23 卷 + 番外（高清 PDF）
网盘链接：https://example.com/pan/comic-01
提取码：C8K2
解压密码：claude2026

保存步骤：打开链接 → 输入提取码 → 转存到自己的网盘 → 下载后解压。
温馨提示：链接 7 天内有效，请先转存；如提示失效，直接回复「补链」，我会在 10 分钟内处理。
资源仅供个人阅读学习，请勿二次传播。`,
        fields: [
          { label: '网盘链接', value: 'https://example.com/pan/comic-01', type: 'link' },
          { label: '提取码', value: 'C8K2', type: 'code' },
          { label: '解压密码', value: 'claude2026', type: 'code' }
        ],
        details: [
          {
            type: 'text',
            heading: '发货前核对',
            body: '确认资源名称、卷数与买家订单一致。合集包约 1.8 GB，内含全卷 PDF、番外 3 篇与封面图。发送前先自行打开链接，确认未失效。'
          },
          {
            type: 'steps',
            heading: '买家保存步骤',
            items: [
              '打开网盘链接，输入提取码 C8K2。',
              '先转存到自己的网盘，再下载压缩包。',
              '解压密码为 claude2026，解压后即可阅读。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 网盘分享页',
            caption: '图 1｜网盘分享页',
            description: '页面顶部显示资源名「深夜食堂 全 23 卷 + 番外」，文件列表共 4 个条目：全卷 PDF、番外 PDF、封面图、解压说明。右下角有「保存到网盘」按钮，提取码输入框位于页面中央。'
          }
        ],
        note: '若买家反馈「链接打不开」，先让对方截图确认是链接失效还是输入错误；确认失效后走补链话术，不要直接同意退款。'
      },
      {
        id: 'comic-02',
        category: 'comic',
        title: '单卷漫画 · 补链专用话术',
        summary: '买家反馈链接失效时使用。先安抚、再补链，附备用链接与提取码。',
        tags: ['售后', '补链'],
        starred: false,
        updatedAt: '2026-12-28',
        message: `您好，抱歉让您久等了，已经为您补好新的链接：

补链地址：https://example.com/pan/comic-backup-02
提取码：B7Q4

这次链接有效期延长至 30 天，建议先转存到自己的网盘，避免再次失效。
如果打开后仍提示「分享已取消」，请把截图发我，我马上为您重新生成。
给您带来不便，抱歉。`,
        fields: [
          { label: '补链地址', value: 'https://example.com/pan/comic-backup-02', type: 'link' },
          { label: '提取码', value: 'B7Q4', type: 'code' },
          { label: '适用规格', value: '单卷 / 短篇合集（≤ 500 MB）', type: 'text' }
        ],
        details: [
          {
            type: 'text',
            heading: '适用场景',
            body: '仅用于已成交订单的链接失效补发，不用于新订单首发的自动话术。单卷资源通常 80–300 MB，补链后 30 天内有效。'
          },
          {
            type: 'steps',
            heading: '补链处理流程',
            items: [
              '让买家发送「链接失效」截图，确认不是提取码输错。',
              '从备份目录重新生成分享链接，复制到本话术。',
              '发送后提醒买家先转存，并在订单备注「已补链 + 日期」。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 补链成功页',
            caption: '图 1｜补链成功提示',
            description: '网盘分享成功后的弹窗截图：顶部显示「分享成功」，中间是新的分享链接与提取码，下方「复制链接及提取码」按钮为高亮状态，有效期一栏显示「30 天」。'
          }
        ],
        note: '同一订单补链超过 2 次时，先检查资源是否被平台限制，必要时改为邮箱发送压缩包。'
      },
      {
        id: 'comic-03',
        category: 'comic',
        title: '漫画在线阅读 · 预览版发货',
        summary: '适合先看后买的场景，发送在线阅读链接与访问码，附页面截图说明。',
        tags: ['在线预览', '高频'],
        starred: true,
        updatedAt: '2026-12-29',
        message: `您好，您要的漫画在线预览链接已经开通：

在线阅读：https://example.com/read/comic-03
访问码：READ

打开后输入访问码即可试读前 12 页，支持手机横屏与双页模式。
预览内容为第一卷节选，如需完整合集，直接回复「完整版」即可。
如页面加载较慢，请切换 Wi-Fi 或稍等 10 秒后刷新。`,
        fields: [
          { label: '在线阅读', value: 'https://example.com/read/comic-03', type: 'link' },
          { label: '访问码', value: 'READ', type: 'code' },
          { label: '试读范围', value: '前 12 页 / 第一卷', type: 'text' }
        ],
        details: [
          {
            type: 'link',
            heading: '在线预览入口',
            url: 'https://example.com/read/comic-03',
            note: '手机端建议横屏阅读；页面有效期 72 小时，过期可回复「续期」。'
          },
          {
            type: 'image',
            heading: '图片描述 · 阅读器界面',
            caption: '图 1｜在线阅读器首屏',
            description: '阅读器顶部为作品名「海边的理发店」与章节下拉框，中间是双页漫画，底部工具栏包含页码「1 / 12」、单页/双页切换与亮度按钮；右上角显示访问码已验证的绿色标记。'
          },
          {
            type: 'text',
            heading: '发货提醒',
            body: '预览链接不等同于完整资源，话术中不要出现「完整版已发」等表述，避免买家误解。'
          }
        ],
        note: '访问码统一使用 4 位大写字母，便于买家输入；如买家需要继续阅读，再转入合集发货流程。'
      },

      /* --------------------------- 影视播放器发货 --------------------------- */
      {
        id: 'player-01',
        category: 'player',
        title: '影视播放器 · 安装包 + 激活码',
        summary: 'Windows / macOS 桌面端安装包，含激活码、备用下载地址与安装核对步骤。',
        tags: ['自动发货', '高频', '双端'],
        starred: true,
        updatedAt: '2026-12-30',
        message: `您好，影视播放器安装包与激活码已备好，请按以下步骤安装：

下载地址：https://example.com/download/player-setup
备用地址：https://example.com/download/player-setup-backup
激活码：CLDE-9F2K-7Q8M

安装步骤：
1. 下载后解压，Windows 双击 setup.exe，macOS 打开 dmg 并拖入 Applications。
2. 首次打开如提示「未知开发者」，在系统设置中允许运行。
3. 进入「设置 - 激活」，粘贴上方激活码，显示「已激活」即可。

激活码一机一码，请勿分享给他人；如提示已被使用，请把提示截图发我处理。`,
        fields: [
          { label: '下载地址', value: 'https://example.com/download/player-setup', type: 'link' },
          { label: '备用地址', value: 'https://example.com/download/player-setup-backup', type: 'link' },
          { label: '激活码', value: 'CLDE-9F2K-7Q8M', type: 'code' },
          { label: '适用系统', value: 'Windows 10+ / macOS 12+', type: 'text' }
        ],
        details: [
          {
            type: 'steps',
            heading: '安装与激活',
            items: [
              '解压安装包，按系统选择 setup.exe 或 dmg。',
              '首次启动被拦截时，在「隐私与安全性」中放行。',
              '打开设置 → 激活，粘贴激活码，确认状态为「已激活」。',
              '如画面加载失败，把「解码方式」切换为硬件解码后重启播放器。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 激活界面',
            caption: '图 1｜激活设置页',
            description: '播放器设置页截图：左侧导航选中「激活」，右侧输入框内为 16 位激活码（中间用连字符分组），下方状态栏显示绿色「已激活 · 永久有效」，右下角是「立即激活」按钮。'
          },
          {
            type: 'text',
            heading: '注意事项',
            body: '部分安全软件会把安装包误报为风险文件，可先加入信任区再解压；激活码不要发到群聊或公开页面。'
          }
        ],
        note: '买家反馈激活失败时，先确认激活码没有多复制空格；仍失败则收集设备码与截图，统一走换码流程。'
      },
      {
        id: 'player-02',
        category: 'player',
        title: '播放器 · 手机端安装与配置',
        summary: 'iOS / Android 手机端安装说明，含安装地址、邀请码与配置链接。',
        tags: ['手机端', '安装指导'],
        starred: false,
        updatedAt: '2026-12-27',
        message: `您好，手机端播放器的安装方式已经为您整理好：

手机下载：https://example.com/player/mobile
邀请码：MOB8
配置地址：https://example.com/player/config

Android：下载 APK 后允许「安装未知来源应用」，安装完成打开并填写邀请码。
iPhone：用 Safari 打开下载页，按提示安装描述文件，再到「设置 - 通用 - VPN 与设备管理」中信任。

安装完成后，在「配置」页粘贴配置地址并保存，返回首页即可使用。`,
        fields: [
          { label: '手机下载', value: 'https://example.com/player/mobile', type: 'link' },
          { label: '配置地址', value: 'https://example.com/player/config', type: 'link' },
          { label: '邀请码', value: 'MOB8', type: 'code' },
          { label: '支持系统', value: 'iOS 15+ / Android 10+', type: 'text' }
        ],
        details: [
          {
            type: 'steps',
            heading: '手机端安装',
            items: [
              'Android 下载 APK，允许安装未知来源应用。',
              'iPhone 使用 Safari 打开下载页并安装描述文件。',
              '在系统设置中信任对应开发者证书。',
              '打开 App，填写邀请码与配置地址并保存。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · iOS 信任页面',
            caption: '图 1｜iOS 设备管理页',
            description: 'iPhone「设置 - 通用 - VPN 与设备管理」页面截图：企业级应用一栏显示开发者名称，右侧为蓝色「信任」按钮；下方弹窗标题为「信任企业级开发者」，包含「信任」与「取消」两个选项。'
          },
          {
            type: 'text',
            heading: '常见问题',
            body: 'iPhone 安装后打不开，多数是描述文件未信任；Android 解析失败时，重新下载完整 APK，不要用微信内置浏览器打开。'
          }
        ],
        note: 'iOS 描述文件可能随签名更新而变化，如旧链接失效，直接从后台复制最新手机下载地址替换。'
      },
      {
        id: 'player-03',
        category: 'player',
        title: '播放器 · 换机 / 重装恢复',
        summary: '买家更换设备或重装系统后，用于解绑旧设备并恢复激活。',
        tags: ['售后', '换机'],
        starred: false,
        updatedAt: '2026-12-26',
        message: `您好，换机 / 重装后的激活恢复已经为您登记：

订单编号：CL20261230
恢复激活码：CLDE-R3ST-8N2P
下载地址：https://example.com/download/player-setup

请先在新设备安装播放器，再进入「设置 - 激活」输入上方恢复激活码。
原设备将在 10 分钟内自动解绑，无需额外操作。
如新设备仍提示「激活码已被使用」，请把设备名称与提示截图发我，我为您手动释放名额。`,
        fields: [
          { label: '订单编号', value: 'CL20261230', type: 'text' },
          { label: '恢复激活码', value: 'CLDE-R3ST-8N2P', type: 'code' },
          { label: '下载地址', value: 'https://example.com/download/player-setup', type: 'link' }
        ],
        details: [
          {
            type: 'text',
            heading: '适用条件',
            body: '每个激活码每 30 天可自助换机 1 次；超过次数或提示风控时，需要人工释放旧设备名额。'
          },
          {
            type: 'steps',
            heading: '换机恢复流程',
            items: [
              '核对买家订单编号与购买渠道。',
              '在后台将该订单标记为「换机恢复」，生成一次性恢复码。',
              '发送本话术，提醒买家先装再激活。',
              '10 分钟后让买家重新打开激活页确认状态。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 订单核验卡',
            caption: '图 1｜后台订单核验卡',
            description: '后台订单详情截图：顶部为订单编号与购买日期，中间「设备绑定」一栏显示旧设备名称与解绑倒计时，底部是「释放名额」按钮；右侧备注区写着「换机恢复 · 已登记」。'
          }
        ],
        note: '恢复激活码只可使用一次；若买家 24 小时内未激活，需要在后台作废并重新生成。'
      },

      /* ------------------------- 视频极速下载发货 ------------------------- */
      {
        id: 'video-01',
        category: 'video',
        title: '视频极速下载 · 桌面端安装与口令',
        summary: '桌面端安装包 + 加速口令，适合首次开通的买家，附备用线路。',
        tags: ['自动发货', '高频', '桌面端'],
        starred: true,
        updatedAt: '2026-12-30',
        message: `您好，视频极速下载桌面端已为您开通：

下载地址：https://example.com/download/video-downloader
备用线路：https://example.com/download/video-downloader-backup
加速口令：FAST2026

安装步骤：
1. 下载并安装客户端，首次打开选择「口令激活」。
2. 粘贴加速口令 FAST2026，点击确认。
3. 复制需要保存的视频页面链接，粘贴到「新建任务」即可开始下载。

请仅下载您有权保存的内容，遵守平台规则与版权要求。
如遇下载速度慢，优先切换备用线路或更换节点。`,
        fields: [
          { label: '下载地址', value: 'https://example.com/download/video-downloader', type: 'link' },
          { label: '备用线路', value: 'https://example.com/download/video-downloader-backup', type: 'link' },
          { label: '加速口令', value: 'FAST2026', type: 'code' },
          { label: '支持系统', value: 'Windows 10+ / macOS 12+', type: 'text' }
        ],
        details: [
          {
            type: 'steps',
            heading: '首次使用',
            items: [
              '安装客户端并打开，选择「口令激活」。',
              '粘贴加速口令，确认后顶部显示「已加速」。',
              '复制视频页面链接，在「新建任务」中粘贴并选择清晰度。',
              '下载完成后在「已完成」中打开文件所在目录。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 新建任务窗口',
            caption: '图 1｜新建下载任务',
            description: '客户端主界面截图：左上角为「新建任务」弹窗，链接输入框内已粘贴一条视频页面地址，清晰度下拉框选中「1080P」，底部「开始下载」按钮为橙色高亮；右下角任务列表显示下载速度约 8.6 MB/s。'
          },
          {
            type: 'text',
            heading: '使用边界',
            body: '话术中明确提醒买家仅保存有权使用的内容，不提供破解、去水印或绕过付费墙的指导。'
          }
        ],
        note: '口令按批次发放，若提示「口令已过期」，从后台复制当前批次口令替换，不要沿用旧批次。'
      },
      {
        id: 'video-02',
        category: 'video',
        title: '视频极速下载 · 解析失败排查',
        summary: '下载任务提示解析失败时使用，含三步排查、测试链接与反馈邮箱。',
        tags: ['售后', '排查'],
        starred: false,
        updatedAt: '2026-12-25',
        message: `您好，下载任务提示「解析失败」时，请按下面三步排查：

1. 确认链接完整：复制视频页面地址，不要带多余的分享文案或空格。
2. 更换节点：在右上角节点列表切换为「自动选择」，然后重新新建任务。
3. 更新客户端：打开「设置 - 关于」检查版本，低于 3.2.0 请先升级。

测试链接：https://example.com/video/sample
如果仍无法解析，请把「任务截图 + 视频链接 + 客户端版本」发送到 find@example.com，我们会逐一核对。`,
        fields: [
          { label: '测试链接', value: 'https://example.com/video/sample', type: 'link' },
          { label: '反馈邮箱', value: 'find@example.com', type: 'text' },
          { label: '当前版本', value: '3.2.0 及以上', type: 'text' }
        ],
        details: [
          {
            type: 'steps',
            heading: '排查顺序',
            items: [
              '先复制纯链接重新新建任务，排除分享文案干扰。',
              '切换节点后重试，观察是否仍提示解析失败。',
              '核对客户端版本，低于 3.2.0 先升级。',
              '用测试链接确认是单个视频问题还是客户端问题。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 错误提示',
            caption: '图 1｜解析失败提示',
            description: '客户端任务列表截图：某条任务右侧显示红色感叹号，悬浮提示框写着「解析失败（错误码 1024）」，下方有「重试」与「复制错误信息」两个按钮；右上角节点显示为「自动选择」。'
          },
          {
            type: 'text',
            heading: '升级说明',
            body: '覆盖安装不会清空已完成任务；如仍失败，先导出日志再卸载重装。'
          }
        ],
        note: '不要直接让买家卸载重装；先确认测试链接是否正常，避免把平台侧问题误判为买家环境问题。'
      },
      {
        id: 'video-03',
        category: 'video',
        title: '视频极速下载 · 会员兑换与批量任务',
        summary: '30 天会员兑换说明，含兑换链接、兑换码与批量任务设置建议。',
        tags: ['会员', '批量任务'],
        starred: false,
        updatedAt: '2026-12-24',
        message: `您好，您的 30 天会员权益已生成：

兑换地址：https://example.com/video/redeem
兑换码：VIP-30D-8K2M

兑换步骤：打开兑换页 → 登录账号 → 粘贴兑换码 → 点击「立即兑换」。
兑换成功后，客户端右上角头像旁会显示「会员 · 30 天」，批量任务上限提升至 20 条。

批量下载建议一次添加不超过 10 条任务，并保持客户端在前台运行。
权益仅限当前账号使用，不支持转赠或折现。`,
        fields: [
          { label: '兑换地址', value: 'https://example.com/video/redeem', type: 'link' },
          { label: '兑换码', value: 'VIP-30D-8K2M', type: 'code' },
          { label: '会员时长', value: '30 天', type: 'text' },
          { label: '批量上限', value: '20 条', type: 'text' }
        ],
        details: [
          {
            type: 'link',
            heading: '会员兑换入口',
            url: 'https://example.com/video/redeem',
            note: '兑换前需先登录购买时使用的账号；兑换后权益即时生效，不支持退换。'
          },
          {
            type: 'steps',
            heading: '批量任务设置',
            items: [
              '在「设置 - 下载」中将同时下载数设为 3–5。',
              '一次性添加不超过 10 条任务，等待前一批完成后再追加。',
              '在「完成后」选择「不自动关机」，避免误操作。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 会员中心',
            caption: '图 1｜会员中心状态',
            description: '会员中心页截图：顶部卡片显示「会员 · 30 天」与到期日期，中间是「批量任务 20 条」的权益对比表，底部「兑换码」输入框旁有「立即兑换」按钮；右上角头像旁有金色会员标识。'
          }
        ],
        note: '兑换码区分大小写，建议整段复制；若提示「已被使用」，先核对买家是否重复点击兑换。'
      },

      /* ------------------------------ 电子书代找 ------------------------------ */
      {
        id: 'ebook-01',
        category: 'ebook',
        title: '电子书代找 · 找到后发货',
        summary: '已找到指定电子书时使用，含在线书单、提取码与格式说明。',
        tags: ['自动发货', '高频', '多格式'],
        starred: true,
        updatedAt: '2026-12-29',
        message: `您好，您委托代找的电子书已经找到了：

在线书单：https://example.com/books/found
提取码：BOOK

本次共找到 3 本，格式为 EPUB + PDF + MOBI，已按「书名 / 作者 / 版本」整理在书单页。
打开书单页输入提取码后，可逐本保存；如需整套打包，直接回复「打包」即可。

请确认书名与版本是否符合预期，电子书仅供个人学习使用，请勿用于商业传播。`,
        fields: [
          { label: '在线书单', value: 'https://example.com/books/found', type: 'link' },
          { label: '提取码', value: 'BOOK', type: 'code' },
          { label: '包含格式', value: 'EPUB / PDF / MOBI', type: 'text' },
          { label: '本次数量', value: '3 本', type: 'text' }
        ],
        details: [
          {
            type: 'link',
            heading: '在线书单',
            url: 'https://example.com/books/found',
            note: '书单页含 3 本书的封面、出版社、出版年份与文件大小；提取码 7 天内有效。'
          },
          {
            type: 'image',
            heading: '图片描述 · 书单页',
            caption: '图 1｜代找书单页',
            description: '书单页截图：顶部标题为「代找结果 · 3 本」，下方三行卡片依次为《人类简史》《置身事内》《纳瓦尔宝典》，每行右侧标注格式标签与文件大小，底部是「保存全部」按钮；页面右上角显示提取码已验证。'
          },
          {
            type: 'steps',
            heading: '买家确认步骤',
            items: [
              '打开书单页并输入提取码。',
              '核对书名、作者与版本是否与需求一致。',
              '逐本保存，或回复「打包」获取压缩包。',
              '确认无误后回复「已收到」，订单完成。'
            ]
          }
        ],
        note: '如买家需要的版本与书单不一致，先记录差异，再走「未找到 / 替代方案」话术，不要直接改发其他版本。'
      },
      {
        id: 'ebook-02',
        category: 'ebook',
        title: '电子书代找 · 未找到 / 替代方案',
        summary: '未找到原书或版本不符时使用，提供替代书单、换书或退款选项。',
        tags: ['售后', '替代方案'],
        starred: false,
        updatedAt: '2026-12-23',
        message: `您好，关于您委托代找的电子书，先跟您说明一下结果：

您指定的版本暂时没有找到可用的完整文件。我们为您准备了两个方案：
方案一：更换为同作者的相近版本，候选书单见 https://example.com/books/alternative
方案二：直接申请全额退款，无需说明理由。

如果选择方案一，请回复想要的书名序号，我们会在 2 小时内重新发货；
如果选择方案二，请回复「退款」，我们会尽快为您处理。
给您带来不便，抱歉。`,
        fields: [
          { label: '候选书单', value: 'https://example.com/books/alternative', type: 'link' },
          { label: '回复时限', value: '24 小时内', type: 'text' },
          { label: '售后邮箱', value: 'find@example.com', type: 'text' }
        ],
        details: [
          {
            type: 'text',
            heading: '处理原则',
            body: '先说明结果，再给选项，不替买家做决定。替代书单最多列 3 本，必须标注与原需求的差异（版本、译者、完整性）。'
          },
          {
            type: 'steps',
            heading: '后续处理',
            items: [
              '买家选替代书：确认序号后重新走「找到后发货」流程。',
              '买家选退款：核对订单状态，原路退回并备注「未找到 · 已退款」。',
              '24 小时内未回复：发送一次提醒，不重复催单。'
            ]
          },
          {
            type: 'link',
            heading: '候选书单示例',
            url: 'https://example.com/books/alternative',
            note: '示例页面仅列出替代版本，不包含原书；打开前请确认已替换为真实书单地址。'
          },
          {
            type: 'image',
            heading: '图片描述 · 方案说明卡',
            caption: '图 1｜替代方案说明卡',
            description: '聊天窗口中的方案说明卡截图：顶部为「未找到指定版本」提示，中间并排两个选项卡片「更换版本」与「全额退款」，底部一行小字写着「24 小时内回复有效」。'
          }
        ],
        note: '退款和换书只能二选一；买家选定后及时关闭原需求单，避免重复发货。'
      },
      {
        id: 'ebook-03',
        category: 'ebook',
        title: '电子书代找 · 下单前确认清单',
        summary: '接单前先确认书名、作者、版本与格式，减少找错和售后。',
        tags: ['接单', '确认清单'],
        starred: false,
        updatedAt: '2026-12-22',
        message: `您好，为了避免找错版本，麻烦先确认以下信息：

1. 书名（尽量写全名，包含副标题）
2. 作者 / 译者
3. 出版社或版次（如有）
4. 需要的格式：EPUB / PDF / MOBI / AZW3
5. 是否接受同作者替代版本：接受 / 不接受

您也可以直接填写需求表：https://example.com/books/request
我们会在 24 小时内回复是否能找到；确认找到后再付款，找不到不收费。`,
        fields: [
          { label: '需求收集表', value: 'https://example.com/books/request', type: 'link' },
          { label: '回复时限', value: '24 小时内', type: 'text' },
          { label: '可接受格式', value: 'EPUB / PDF / MOBI / AZW3', type: 'text' }
        ],
        details: [
          {
            type: 'steps',
            heading: '接单确认清单',
            items: [
              '书名是否完整，是否包含副标题或系列名。',
              '作者、译者、出版社、版次是否至少确认两项。',
              '格式优先级是否明确，是否接受扫描版 PDF。',
              '是否接受替代版本，回复时限是否已告知。'
            ]
          },
          {
            type: 'image',
            heading: '图片描述 · 需求确认卡',
            caption: '图 1｜需求确认卡',
            description: '需求确认卡截图：卡片顶部为「代找需求 #A203」，下方依次列出书名、作者、格式偏好与「接受替代版本」开关，底部有「提交需求」按钮；右上角标注「预计 24 小时内回复」。'
          },
          {
            type: 'link',
            heading: '需求收集表',
            url: 'https://example.com/books/request',
            note: '收集表仅用于登记需求，不收取定金；确认找到后再发送付款方式。'
          },
          {
            type: 'text',
            heading: '沟通口径',
            body: '不要在确认版本前承诺「一定能找到」；先说范围，再给时限，避免买家预期落空。'
          }
        ],
        note: '代找服务只提供个人学习用途的资料检索，不承接盗版扫描、整本复印或商业分发需求。'
      }
    ]
  };
})();

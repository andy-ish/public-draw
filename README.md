# 翻牌抽奖

一张铺满扑克牌的纯色牌桌。点击一张牌，牌会从原位移到屏幕中央，翻面显示抽中的号码。点击任意位置继续，号码会落入底部的抽取记录。

## 给客户发链接

在部署地址后加上 `?n=人数` 即可。比如 50 人参加，就把链接写成 `https://example.com/?n=50`，将域名换成实际部署域名。

| 链接参数 | 打开后的效果 |
| --- | --- |
| 省略 `n` | 默认 32 张牌，号码为 1 到 32 |
| `?n=50` | 50 张牌，号码为 1 到 50 |
| `?n=1` | 只有一张牌，号码为 1 |

`n` 接受 1 到 1000 的整数。参数无效时页面会提示修正链接。所有牌都铺在一屏内，牌数越多，牌越小。手机上人数较多时，单张牌的点击区域也会随之缩小。

**一场抽奖用同一个页面主持。** 每个标签页独立抽取，结果只保存在当前页面内存中。刷新页面会清空记录，并按链接里的人数重新开局。

## 抽取规则

- 铺牌时随机调整位置、倾角和叠放顺序，给每张牌留出可点的中心。鼠标悬停时，牌会抬到最上层。点击之后才生成号码。
- 每次点击都用浏览器的 `crypto.getRandomValues()` 从剩余号码中等概率选取一个。通过拒绝采样消除取模偏差，选中的号码立即移出号码池。
- 翻牌和收牌期间锁定操作。翻开后，点击任意位置或按 Esc 继续。开启系统的「减少动态效果」后会跳过移动和翻转。
- 新号码依次落在底栏已有号码的右侧。底栏放满后，最右一格显示最新号码，省略号代表中间的记录。点击「查看全部」可翻页查看完整记录，每页 12 个，最新一次排在最前。最后一张牌收起时自动展开记录。

## 本地运行

使用 Node.js 和 npm，在项目根目录执行以下命令。

```sh
npm ci
npm run dev
```

打开 [本地牌桌](http://localhost:3000/) 或 [50 人示例](http://localhost:3000/?n=50)。

## 检查与生产运行

```sh
npm run lint
npm run build
npm start
```

项目使用 Next.js App Router、React 和 TypeScript。浏览器读取链接中的 `n` 并完成抽取和记录。悬浮使用 CSS transition，抽牌与收牌使用 Web Animations API，翻面使用 CSS 3D。

## 静态部署

每次推送到 `main`，GitHub Actions 会执行 `npm ci` 和 `STATIC_EXPORT=true npm run build`，然后用 SCP 把 `out/` 里的文件直接上传到网站根目录。服务器只需要提供静态文件服务。浏览器从地址栏读取 `?n=50`，所有人数共用同一份构建产物。

先在服务器上建好站点目录，确保部署用户可以写入。将该用户的 SSH 公钥加入其 `~/.ssh/authorized_keys`。在 GitHub 仓库的 **Settings → Secrets and variables → Actions → New repository secret** 中添加以下配置。

| Secret | 内容 |
| --- | --- |
| `DEPLOY_HOST` | 服务器域名或 IP，例如 `draw.example.com` |
| `DEPLOY_USER` | 能写入站点目录的 SSH 用户名 |
| `DEPLOY_PATH` | 站点根目录的绝对路径，例如 `/var/www/draw` |
| `DEPLOY_SSH_KEY` | 部署专用、无口令的 SSH 私钥全文，保留首尾标记和换行 |
| `DEPLOY_KNOWN_HOSTS` | 已核验的服务器主机公钥记录，采用 OpenSSH `known_hosts` 格式。使用非默认端口时，行首写成 `[draw.example.com]:2222` |
| `DEPLOY_PORT` | 可选，SSH 端口，默认 `22` |

服务器应将 `DEPLOY_PATH/index.html` 作为域名首页，并从同一目录提供 `/_next/` 等静态资源。SCP 会覆盖同名文件，保留其他文件。

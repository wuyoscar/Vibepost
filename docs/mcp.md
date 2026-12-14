# MCP 服务：让外部 Agent 操作 Vibepost

Vibepost 自带一个 MCP 服务。任何会说 MCP（stdio）的 Agent 都能经它操作正在运行的 App：终端里的 Claude Code、Antigravity（AGY）、Codex，Claude Desktop、Cursor 这类桌面客户端，或你自己写的程序。

它能做的事：列出、新建（也能照模板）、打开稿子，写卡片内容、标题与小红书正文，插片段，换主题、配色、字体与版式，从本机路径插图，出图看每一页，导出 PNG / ZIP / 长图到指定文件夹，发送到 iPhone。和 App API（[app-api.md](app-api.md)）是同一套能力与校验：工具在页面里只经 `window.mediacraft` 执行，改动马上出现在 App 里。App 里的 AI 助手是另一条路（App 自己启动本机的 Claude Code 或 Codex），见 [app-api.md 的 ai 一节](app-api.md#aiai-会话本机-claude-code-或-codex)。

一般的分工：Agent 收集信息、写稿，用 Vibepost 排版、看图检查；人在 App 里看一眼、改几个字，点发送。

## 接入

| | |
| --- | --- |
| 服务名 | `mediacraft` |
| 可执行文件 | `/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp`（Swift，stdio，没有参数，不依赖 Node） |
| 开关 | AI 助手 › 设置（齿轮）› 外部 Agent（MCP）›「允许外部 Agent 连接」，默认关（见下面的「安全」） |
| 套接字 | `~/Library/Application Support/MediaCraft/mcp.sock`，MCP 服务经它连到 App |

两步：先在 App 里打开开关，再在 Agent 那边把这个可执行文件登记成一个 stdio 的 MCP 服务。App 没装在「应用程序」里时路径不一样，以 App 里「复制接入命令」复制出来的为准。Windows 的写法见后面的「Windows 接入」。

### Claude Code

```sh
claude mcp add mediacraft -- "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp"
```

这行也可以在 App 里复制：AI 助手 › 设置（齿轮）› 外部 Agent（MCP）›「复制接入命令」（复制的是这台 Mac 上 App 实际的位置）。`claude mcp add` 默认只在当前项目里登记（local）；想在所有项目里都能用，加 `-s user`。登记之后新开的 Claude Code 会话里就有 `mcp__mediacraft__*` 这些工具，`/mcp` 里能看到它连没连上。

仓库里有一份配套的技能 [`skills/vibepost/SKILL.md`](../skills/vibepost/SKILL.md)，写了调研、写稿、挑样式、出图检查、交给用户这一套流程。装进 Claude Code（在仓库根目录运行）：

```sh
ln -s "$PWD/skills/vibepost" ~/.claude/skills/vibepost
```

### Antigravity（AGY）

```sh
agy mcp add mediacraft -- "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp"
```

也可以在 App 里切到「外部 Agent（MCP）› Antigravity」复制当前安装位置的命令。注意 `agy mcp add` 的选项（如 `--env`）必须写在服务名 `mediacraft` 之前（与 `claude mcp add` 相反）。

如果想手动配置，可在 Antigravity 里点 `Additional Options (...) > MCP Servers`，或直接编辑 `~/.gemini/config/mcp_config.json`（与 App 里「JSON 配置」标签页复制出的内容相同）：

```json
{
  "mcpServers": {
    "mediacraft": { "command": "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp" }
  }
}
```

登记之后，Antigravity 里会看到 `mcp_mediacraft_*` 这些工具（例如 `mcp_mediacraft_create_draft`、`mcp_mediacraft_render_pages`）。把配套技能装进 Antigravity（全局，或放到工作区的 `.agents/skills/vibepost`）：

```sh
ln -s "$PWD/skills/vibepost" ~/.gemini/config/skills/vibepost
```

### Codex

```sh
codex mcp add mediacraft -- "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp"
```

或者直接在 `~/.codex/config.toml` 里写：

```toml
[mcp_servers.mediacraft]
command = "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp"
```

Codex 调用 MCP 工具前可能先问你。`codex exec` 这样没人值守的运行里没人回答，要把这个服务的工具设成不用问（`default_tools_approval_mode`，可选 `auto`、`prompt`、`writes`、`approve`）。不想改全局配置时，两项都可以用 `-c` 只给这一次：

```sh
codex exec \
  -c 'mcp_servers.mediacraft.command="/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp"' \
  -c 'mcp_servers.mediacraft.default_tools_approval_mode="approve"' \
  "用 Vibepost 新建一篇稿子，写三张卡片介绍周末出游，出图检查后导出 ZIP 到桌面"
```

这两项的写法实测过。

### Claude Desktop、Cursor 与别的客户端

多数客户端用同一种 JSON 写法，命令就是那个路径、没有参数：

```json
{
  "mcpServers": {
    "mediacraft": { "command": "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp" }
  }
}
```

- Claude Desktop：写进 `~/Library/Application Support/Claude/claude_desktop_config.json`（Settings › Developer › Edit Config 打开它），改完重新打开 Claude Desktop。
- Cursor：写进项目里的 `.cursor/mcp.json`，或对所有项目生效的 `~/.cursor/mcp.json`。
- 别的客户端：找它配置「本机 stdio MCP 服务」的地方，填上面的命令。有的客户端顶层的键不叫 `mcpServers`，或要多写一项 `"type": "stdio"`，以它自己的文档为准。

### 自己写的 Agent

`mediacraft-mcp` 是一个普通的 stdio MCP 服务：把它当子进程起来，在 stdin / stdout 上每行一条 JSON-RPC。用 MCP 官方 SDK 的 stdio 客户端，或任何带 MCP 客户端的 Agent 框架，命令填这个路径就行，不用别的参数或环境变量。

- 握手回来的 `instructions` 里有一段通用说明，App 开着时后面还接着写作技能的短版与操作手册全文。把它放进模型的系统提示词，模型就知道 App 认哪些写法。
- `tools/list` 给出全部工具和参数的 JSON Schema，直接交给模型当工具定义。
- 工具结果是 MCP 的 `content`：文字（`text`），`render_pages` 另有每页的图（`image`，base64 的 PNG）。出错时 `isError` 为真，文字里是原因。

下面的「一个例子」里有一份能直接跑的 Python 脚本。

开发时用 Debug 构建（`macos/build-app.sh debug`）的话，路径换成 `build.noindex/Vibepost.app/Contents/MacOS/mediacraft-mcp`。环境变量 `MEDIACRAFT_MCP_SOCKET` 可以换套接字的位置（测试用）。

### Windows 接入

Windows 版同样先在 AI 助手 › 设置打开「允许外部 Agent 连接」，默认关闭。在「外部 Agent（MCP）」的客户端标签页里按需要切换并复制：

- **Claude Code**：点击「复制接入命令」得到按实际安装位置生成的 PowerShell 命令：它登记 bundled Electron 可执行文件与 `resources/mcp/stdio.cjs`，并为这个 MCP 进程设置 `ELECTRON_RUN_AS_NODE=1`。服务不要求另装 Node。开发环境的命令另带 `--app-arg` 指向 `windows/`，打包后的命令直接使用 `Vibepost.exe`。
- **Antigravity**：切换到「Antigravity」标签页复制 `agy mcp add --env ELECTRON_RUN_AS_NODE=1 mediacraft -- ...`（`--env` 等选项必须放在服务名 `mediacraft` 之前），或在「JSON 配置」标签页复制标准 JSON 写进 `~/.gemini/config/mcp_config.json`。
- **Codex**：切换到「Codex」标签页点击「复制 Codex 配置」，将 TOML 片段合并到已有的 `config.toml`，再重启 Codex。

其他 stdio 客户端可通过 App API `await mediacraft.mcp.status()` 获取 `agyCommand`、`mcpConfig` / `claudeConfig` JSON 或 `codexConfig` TOML。两者都包括 `--data-dir`，以便连接同一份稿件数据。App 只复制内容，不写入或覆盖全局配置。配置结构示例（路径换成 App 实际返回的值）：

```json
{
  "mcpServers": {
    "mediacraft": {
      "command": "E:\\Apps\\Vibepost\\Vibepost.exe",
      "args": ["E:\\Apps\\Vibepost\\resources\\mcp\\stdio.cjs", "--data-dir", "E:\\VibepostData", "--app", "E:\\Apps\\Vibepost\\Vibepost.exe"],
      "env": { "ELECTRON_RUN_AS_NODE": "1" }
    }
  }
}
```

Windows 的链路为 `客户端 → stdio helper → 本机 Windows 命名管道 → Electron 主进程 → 原有页面 MCP → window.mediacraft`。协议版本、错误码、取消通知与逐请求 `resultType: "complete"` 规则和上文一致。握手只尝试读取正在运行的 App 的手册，不启动 App；工具清单或工具调用连接不上时可启动 App，启动时移除继承的 `ELECTRON_RUN_AS_NODE` 并传入 `--data-dir`。已经发送的调用在断线或重启后不会重放：客户端会看到「可能没有完成」，下一次调用再重连，进程的会话编号保持不变。

数据目录中的 `mcp/endpoint.json` 保存本机管道位置，`mcp/token` 为每次 App 启动生成的随机令牌；`mcp/` 与令牌使用仅当前 Windows 用户的 DACL，管道另用仅当前用户的 DACL 并明确拒绝 NETWORK 身份（远程 SMB 连接）。认证成功后才返回 `{ "ready": true }`。关闭连接开关会断开已认证客户端并使进行中的导出令牌失效。MCP 不监听 TCP 端口；手机下载是独立的临时局域网服务。第二个使用相同数据目录的 App 不抢先前实例的 endpoint。

Windows 图片导入支持 PNG、JPEG、WebP、GIF、BMP，HEIC 先转换成 PNG；沿用一次 20 张、每张 20 MB、总计 60 MB、每张 6400 万像素的上限，并先检查尺寸再解码。图片与导出目录需为已经存在的本机磁盘绝对路径，`~` 可用，UNC 网络路径不接受。导出只接受当前调用的临时令牌，不接受目录分隔符、Windows 设备名或已有同名文件（显式 `overwrite: true` 才覆盖），覆盖通过临时文件替换实现。

Windows 按原生能力提供 `send_to_phone`，替代不支持的 `send_to_iphone`；其他工具顺序保持不变。`export.format` 另支持 `mp4`、`gif`：给 `page` 时导出该动效页，省略时导出全部动效页（仅一页直接保存，多页打包 ZIP，静态页不加入）；`zip` 的动效页为 MP4。不会生成 Apple `.pvt` / Live Photo。`send_to_phone` 在 App 显示有过期时间的二维码，手机同一局域网打开下载页后自行下载文件、复制小红书正文，保存进相册需由用户在手机上完成。

## 一个例子：从新建稿子到出图

不管哪个客户端，做一篇都是这几次工具调用：

| 步 | 工具 | 参数 | 得到什么 |
| --- | --- | --- | --- |
| 1 | `get_writing_skill`、`get_manual` | 没有 | 两份内置技能的全文，写稿、排版之前读 |
| 2 | `create_draft` | `{ "title": "…", "markdown": "…", "caption": "…", "theme": "备忘" }` | 新稿子开在 App 的一个新窗口里，之后的工具都改这篇 |
| 3 | `get_pages` | 没有 | 每页放了哪些块、正文区用了多少，以及这一页的问题（⚠） |
| 4 | `render_pages` | `{ "pages": [1, 2] }`（不给就是全部，一次最多 9 页） | 同上，并附每页的 PNG |
| 5 | `insert_page_break`、`move_section`、`set_style`、`update_draft` … | 按第 3、4 步看到的问题调 | 每次调用都是一步可撤销的改动 |
| 6 | `export` | `{ "format": "zip", "directory": "~/Desktop" }` | 写下的文件路径。文件夹要已经存在 |
| 7 | `send_to_iphone` | 没有 | App 里弹出隔空投送面板，由人选设备 |

在 Claude Code、Codex 里不用自己写这些调用，说一句话就行，比如「用 Vibepost 新建一篇稿子，写三张卡片介绍周末出游，出图检查后导出 ZIP 到桌面」。

自己写程序时，用官方的 Python SDK 是这样（先在 App 里打开「允许外部 Agent 连接」；用 `uv run 文件名.py` 运行，依赖写在文件开头）：

```python
# /// script
# requires-python = ">=3.10"
# dependencies = ["mcp"]
# ///
import asyncio
import base64
import pathlib

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVER = "/Applications/Vibepost.app/Contents/MacOS/mediacraft-mcp"
OUT = pathlib.Path.home() / "Desktop"

MARKDOWN = """# 周末去哪儿

## 出发前准备

1. 查天气
2. 订车票
3. 带充电宝

[[分页]]

## 路上

:::提示
早上七点前出发，不堵车。
:::
"""


async def main():
    async with stdio_client(StdioServerParameters(command=SERVER)) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            async def call(name, **arguments):
                return (await session.call_tool(name, arguments)).content

            await call("create_draft", title="周末去哪儿", markdown=MARKDOWN,
                       caption="周末两天的安排。 #周末 #出游", theme="备忘")

            for item in await call("get_pages"):
                if item.type == "text":
                    print(item.text)

            images = [item for item in await call("render_pages") if item.type == "image"]
            for number, image in enumerate(images, start=1):
                (OUT / f"周末去哪儿-预览-{number}.png").write_bytes(base64.b64decode(image.data))

            for item in await call("export", format="zip", directory=str(OUT)):
                if item.type == "text":
                    print(item.text)


asyncio.run(main())
```

不用 SDK 也行：在 stdin 上每行写一条 JSON-RPC。握手、通知、再调一个工具是这三行：

```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"my-agent","version":"0"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"create_draft","arguments":{"title":"周末去哪儿","markdown":"# 周末去哪儿\n\n1. 查天气"}}}
```

## 怎么连

```
Agent（MCP 客户端）──stdio（JSON-RPC）── mediacraft-mcp ──Unix 域套接字── Vibepost.app（ExternalAgents.swift）── 页面（src/mcp/）── window.mediacraft
```

- `mediacraft-mcp` 由 Agent 启动，自己回答握手（`initialize` / `server/discover`）与 `ping`；`tools/list`、`tools/call` 经 `~/Library/Application Support/MediaCraft/mcp.sock` 交给正在运行的 App，一次一个，按收到的顺序。
- **握手说明**（`instructions`）：一段通用说明（App 是什么、一般流程），App 开着、打开了「允许外部 Agent 连接」时后面再接上**写作技能的短版**与**操作手册全文**（向 App 要 `manual/get`，页面从 `src/skills/skills.js` 写出；操作手册和 [docs/manual.md](manual.md) 一样）。连不上时只有通用说明，提示用 `get_writing_skill`、`get_manual` 读两份内置技能——不为了握手把 App 打开，最多等 5 秒。
- **调用工具时 App 没开**，它先打开 App（`open -b com.wuyoscar.mediacraft`），最多等 20 秒套接字出现；打不开、等不到都在工具结果里说明原因。App 中途退出或重新打开过，下一次调用自动重连。一次调用最多等 10 分钟（导出很多实况也够），过了就断开、说明可能没做完。
- 每个 `mediacraft-mcp` 进程（一次 Agent 会话）有自己的会话编号，每个请求都带上：App 按它记这次会话在改哪篇稿子，重连、页面重新载入都还记得。
- 同时开着两个 Vibepost（比如 Debug 构建与装好的）时，后开的不抢先开的套接字（它不接外部 Agent，设置里也不显示开关），退出时也不删别人的。
- 工具清单也由 App 给，但**只是要清单不会把 App 打开**：MCP 客户端（Claude Code、Codex、Antigravity……）一启动就要清单，所以 App 每次给的清单都记在套接字旁边的 `mcp-tools.json` 里，App 没开时照它回答；调用过一次工具后换成 App 现在的那份（App 更新后多了工具，下一次启动的会话就能看到）。从没记过（刚装好、还没连上过）才打开 App 问一次。App 开着但没打开「允许外部 Agent 连接」时，清单照旧回拒绝的原因。
- 协议版本两代都认：握手式的旧版本（`initialize`，`2025-11-25`、`2025-06-18`、`2025-03-26`、`2024-11-05`）与现行的逐请求声明版本（`_meta` 里的 `io.modelcontextprotocol/protocolVersion`，`2026-07-28`，结果带 `resultType: "complete"`）。不认的版本回 `-32022`（`UnsupportedProtocolVersionError`），不支持的方法回 `-32601`。
- 不支持批量请求（一行 JSON 数组），回 `-32600`。
- App 这一侧的协议（套接字上每行一条 JSON）：连上后 App 先回 `{ "ready": true }`，或拒绝的原因 `{ "error": "…" }` 后断开；之后 `{ id, session, method, params }` → `{ id, result }` 或 `{ id, error }`；App 要断开时先发一行 `{ "error": "…" }`。页面怎么接见 [app-api.md 的 mcp 一节](app-api.md#mcp外部-agent)。

## 安全

- 套接字文件权限 0600，只有自己能连；连进来的进程还要是同一个用户（`getpeereid`），不是就拒绝并说明原因。
- **「允许外部 Agent 连接」**（AI 助手 › 设置，默认关，存在 `mcp.json`）：本机任何同一用户的进程都能连这个套接字，所以要你自己打开；关着时新连接被拒绝，关掉时已连着的先收到原因再断开，Agent 看到的是「Vibepost 里没有打开「允许外部 Agent 连接」」。同一用户的外部 Agent 在开关关闭时尝试连接，App 右上角会出现一条非侵入提醒（「外部 Agent 尝试连接（已拦截）· 去打开」，5 秒限频）；点它只会打开 AI 助手 › AI 设置并滚到开关位置，绝不会自动打开开关，仍由你显式开启。
- 有外部 Agent 连着时每个窗口的顶栏都出现「外部 Agent」；它每个改稿子的调用都是撤销历史里的一步（⌘Z），同时列进那个窗口 AI 助手里的「外部 Agent 的操作」，每行可以单独撤销（之后的改动保留）；新建、打开、导出、发送也列进去（没有撤销）。
- **一个窗口一篇稿子**：它新建的稿子开在一个新窗口里（放到前面但不抢你正在打字的窗口的键盘焦点），不替换你正在看的窗口；`open_draft` 打开的那篇已经在哪个窗口里开着就用那个窗口，没开就开一个新窗口。
- 它只看、只改自己认定的那篇（新建、打开的那篇；没有时是它第一次看、改稿子时最前面那个窗口正开着的那篇），认定由 App 记着（断开重连、页面重新载入都还在），它的请求交给开着那篇的窗口。你在那个窗口里切到别的稿子、或关掉了那个窗口后，那篇不在任何窗口里开着，它的看稿、改稿、出图、导出、发送都报错，要它先 `open_draft`，不会改错稿子。几个 Agent 同时连着时各改各的。
- 内置说明书只读，改它的调用都拒绝。
- 本机文件只由壳碰：`import_images` 的路径要是绝对路径（`~` 可用）、存在的图片文件（每张不超过 20 MB、6400 万像素，一次一共不超过 60 MB，HEIC 等转成 PNG），壳读好、校验过再交给页面；`export` 的文件夹要是已经存在、写得进去的绝对路径，页面做好的文件只能写进这一次调用登记的文件夹，同名文件已经有了时不覆盖，除非给 `overwrite: true`。
- 发送到 iPhone 只会在 App 里弹出隔空投送面板，由人选设备、确认。

## 工具

工具全名在 Claude Code 里是 `mcp__mediacraft__<名字>`，在 Antigravity 里是 `mcp_mediacraft_<名字>`。标 ★ 的和 AI 助手里用的是同一个工具（`src/ai/tools.js`），其余在 `src/mcp/tools.js`。

| 工具 | 做什么 |
| --- | --- |
| `get_manual` | 内置技能「使用 Vibepost」，即操作手册全文（Markdown）：块样式、组件、记号的写法，什么时候用哪种，排版经验（与 docs/manual.md 一样） |
| `get_writing_skill` | 内置技能「写作」全文（Markdown，`src/skills/写作.md`）：讲一件真事、按顺序讲、用作者自己的话、不升华，AI 腔清单，标题 / 卡片 / 小红书正文怎么写，改稿与转述的规矩。写稿、改稿之前读，每次都守 |
| `list_writing_manuals` | 写作手册（补充题材的口味；App 内置的四份标「（内置）」，和用户自己的列在一起，同名时用用户那份）：每份一行「名字：说明」，Agent 按这篇的题材挑一份，用户点名的优先；和写作技能冲突时照写作技能 |
| `read_writing_manual` | 一份写作手册的全文（开头 `name` / `description`，后面是正文 Markdown）；没有这份时回错误 |
| `save_writing_manual` ★ | 提议新建或整份改写一份用户的写作手册（名字和内置的一样时，就是定制那一份）（`name`、`description`、`content`）：App 弹确认框给用户看改动（新建的看开头，修改的看 +N / −M 行与前几行），用户同意才存，拒绝时回「用户没有同意保存这份写作手册」；名字不合规矩直接回错误。不用先认定稿子，列进「外部 Agent 的操作」 |
| `list_templates` ★ | 模板库（仓库自带的整篇示范稿与用户自己存的，`drafts.templates()`）：每套一行「名字（id）— 说明（题材 / 风格，主题）」。不用先认定稿子 |
| `list_drafts` | 全部稿子：id、标题、模式、是不是内置说明书、是不是正在编辑的那篇、最近修改时间 |
| `get_draft` | 认定的那篇（还没新建、打开过时是正在编辑的那篇）：id、只读、标题、小红书正文 `caption`、卡片内容 Markdown、模式、主题、颜色、字体、字号行距、分页个数、图片，以及可选的主题、字体与取值范围 |
| `create_draft` | 新建并在新窗口里打开（标题、卡片内容、小红书正文、模式、主题可一起给；卡片内容里的英文记号收下时换成中文写法）。`template` 给模板的 id 或名字时先照那套模板复制（`drafts.create({ template })`，连示例图一起），再套用其余字段；没有这个模板时回错误 |
| `open_draft` | 打开一篇（之后的工具改这篇）：开着它的窗口，或一个新窗口 |
| `update_draft` | 改标题、小红书正文和 / 或整篇卡片内容（一步可撤销；英文记号收下时换成中文写法） |
| `set_theme` ★ | 换主题（id 或中文名） |
| `set_style` ★ | 颜色、字体、页面尺寸、字号、行距、段距（blockGap）、图片最大高，只改给了的项 |
| `set_mode` ★ | 图文卡片 `cards` / 长文 `article` |
| `list_palettes` | 配色库（内置 48 组与我的配色），可只列浅色或深色 |
| `apply_palette` | 套一组配色（配色 id 或一串色值） |
| `insert_page_break` ★ / `remove_page_break` ★ | 在某一块前后插入 `[[分页]]` / 去掉第 n 个或全部 |
| `move_section` ★ | 把一块或一整节挪到别处 |
| `set_card_css` ★ | 这一篇自己的卡片样式（CSS）：整段换掉或接在后面 |
| `restyle_block` ★ | 给一块换样式：组件（小标签、提示、页尾、等宽、标签列表、步骤）、对齐、标题级别 |
| `insert_section` ★ | 插一个片段（`snippet`：登记表里的 id 或中文名，见操作手册的「片段」一节）或一段 Markdown（`markdown`，英文记号收下时换成中文写法），二选一；位置是 `before` / `after` 的原文或 `position` 的 `start` / `end`（都不给插在末尾）。规则同「插入」菜单里插片段（前后隔空行、首尾多余的 `[[分页]]` 去掉、含 `[[结尾]]` 的只能在末尾），一步可撤销。片段里没有图片，配图用 `import_images` / `insert_image` |
| `import_images` | 按本机绝对路径插图，插在某一块之前或之后（都不给插在末尾），每张一行 |
| `insert_image` ★ / `move_image` ★ / `resize_image` ★ / `crop_image` ★ | 把素材里的图插回正文 / 挪图 / 大小与对齐 / 裁剪 |
| `get_pages` ★ | 每页放了哪些块、正文区用了多少、怎么换的页，以及这一页的问题（⚠ 只有标题、太空、偏挤、溢出） |
| `fit_pages` ★ | 自动微调版式参数（段距 `blockGap`、行距 `lineHeight`、溢出页图片宽度 `widthPercent`，可选 `allowFontShrink` 微调字号），一步可撤销消除轻微溢出与孤页并返回最新分页摘要 |
| `render_pages` | 同上，并附每页卡片的 PNG（MCP 的 image 内容，默认 540 像素宽，一次最多 9 页） |
| `export` | 导出 `zip` / `png`（第几页）/ `long`（长文长图）到指定文件夹，返回写下的路径 |
| `send_to_iphone` | 按页序交给隔空投送（人选设备），小红书正文进剪贴板（空着时不动） |

定位一块用稿子里的一段原文（照抄、不跨行、只出现在一处）；标题指它连同下面的整节。

## 测试

`macos/Tests/MediaCraftShellTests/MCPTests.swift`：测试的客户端经管道对着 `mediacraft-mcp` 的核心（`MCPServer`，可执行文件里跑的就是它）说 JSON-RPC，核心经真的套接字连到 ShellHarness 里的 App，AirDrop 是假接收端。覆盖握手与两代协议版本、工具清单、写作手册的列出 / 读取 / 提议保存（`WritingManualsTests.swift`）、新建 → 写正文 → 换主题 → 出图 → 导出 → 发送、内置说明书只读、按路径插图、模板与片段（`list_templates`、`create_draft` 带 `template`、`insert_section` 与撤销、操作记录）、⌘Z 与逐条撤销、切走稿子后不再改（重连后仍记得）、开关与复制接入命令、用户检查、两个 Vibepost 不抢套接字、App 没开时先打开它。

Windows：`node --test windows/tests/mcp*.test.cjs` 以真实 stdio 子进程连接真实本机命名管道，验证 Swift 的全部协议版本、工具转发、令牌与管道实际 DACL、默认关闭与保存、关开关断线、导入各项上限、导出令牌与覆盖、断线不重放、取消排队调用，以及 Mac 原有 30 工具与 Windows 能力分支；另执行实际主进程的窗口路由与 IPC 处理代码，以窗口替身验证跨窗口导出令牌、页面版本、内置只读稿绑定与后台 AI 占用。Unix 环境可注入 socket 路径运行相同服务测试；测试素材与数据在仓库 `.scratch/windows-mcp-tests/` 下，结束后清理。

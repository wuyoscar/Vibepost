// 外部 Agent（MCP）在界面上：顶栏里连着时的提示、AI 助手设置里的开关与「复制接入命令」、AI 助手里「外部 Agent 的操作」
// （每行同会话里的动作行，可以逐个撤销，src/ai/panel.js 的 actionLine）。只经 App API（mediacraft.mcp）与 src/mcp/server.js 工作。
(function (root) {
  "use strict";

  const mc = root.mediacraft;
  const server = root.MediaCraftMCP;
  const $ = (selector) => document.querySelector(selector);

  const indicator = $("#mcpIndicator");
  const indicatorText = $("#mcpIndicatorText");
  const refusedNotice = $("#mcpRefusedNotice");
  const refusedOpenBtn = $("#mcpRefusedOpenBtn");
  const refusedDismissBtn = $("#mcpRefusedDismissBtn");
  const aiSettings = $("#aiSettings");
  const settings = $("#mcpSettings");
  const enabledInput = $("#mcpEnabledInput");
  const settingsState = $("#mcpSettingsState");
  const clientTabs = $("#mcpClientTabs");
  const clientTabButtons = [...(clientTabs?.querySelectorAll("[data-mcp-client]") ?? [])];
  const command = $("#mcpCommand");
  const commandHint = $("#mcpCommandHint");
  const copyButton = $("#mcpCopyBtn");
  const copyLabel = copyButton.querySelector("span");
  const logBox = $("#mcpLogBox");
  const logDot = $("#mcpLogDot");
  const logCount = $("#mcpLogCount");
  const logList = $("#mcpLog");
  const logEmpty = $("#mcpLogEmpty");
  const aiButton = $("#aiButton");
  const appStatus = $("#statusText");

  let activeClient = "claude";

  const time = (at) => new Date(at).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });

  function clientSpec(status, client) {
    if (client === "agy") {
      return {
        payload: status.agyCommand ?? "",
        hint: "终端运行，或写进 ~/.gemini/config/mcp_config.json",
        button: "复制 Antigravity 命令",
        title: "在终端里运行这行，把 Vibepost 登记为 Antigravity 的 MCP 服务",
        copied: "已复制 Antigravity 接入命令，在终端里运行一次即可",
        emptyError: "没有 Antigravity 接入命令",
      };
    }
    if (client === "codex") {
      if (status.codexCommand) {
        return {
          payload: status.codexCommand,
          hint: "终端运行，或写进 ~/.codex/config.toml",
          button: "复制 Codex 命令",
          title: "在终端里运行这行，把 Vibepost 登记为 Codex 的 MCP 服务",
          copied: "已复制 Codex 接入命令，在终端里运行一次即可",
          emptyError: "没有 Codex 接入命令",
        };
      }
      return {
        payload: status.codexConfig ?? "",
        hint: "合并到 ~/.codex/config.toml 后重启 Codex",
        button: "复制 Codex 配置",
        title: "复制 Codex MCP 配置片段，合并到现有 config.toml",
        copied: "已复制 Codex 配置，合并到现有 config.toml 后重启 Codex",
        emptyError: "没有 Codex 接入配置",
      };
    }
    if (client === "json") {
      const config = status.mcpConfig ?? status.claudeConfig ?? null;
      return {
        payload: config ? JSON.stringify(config, null, 2) : "",
        hint: "写进 ~/.gemini/config/mcp_config.json、.cursor/mcp.json 或 claude_desktop_config.json",
        button: "复制 JSON 配置",
        title: "复制通用 MCP JSON 配置（Antigravity、Cursor、Claude Desktop 等）",
        copied: "已复制 MCP JSON 配置",
        emptyError: "没有 MCP JSON 配置",
      };
    }
    return {
      payload: status.command ?? "",
      hint: "在终端里运行一次即可（全局加 -s user）",
      button: "复制接入命令",
      title: "在终端里运行这行，把 Vibepost 登记为 Claude Code 的 MCP 服务",
      copied: "已复制接入命令，在终端里运行一次即可",
      emptyError: "没有接入命令",
    };
  }

  function report(task) {
    task().catch((error) => {
      appStatus.textContent = error.message || String(error);
      render();
    });
  }

  function render() {
    const status = server.status();
    const log = server.log();
    const refused = server.refused?.() ?? null;
    const connected = status.available && status.clients > 0;
    indicator.hidden = !connected;
    indicatorText.textContent = status.clients > 1 ? `外部 Agent × ${status.clients}` : "外部 Agent";
    indicator.setAttribute("aria-label", `外部 Agent 已连接（${status.clients} 个），看它做了什么`);
    indicator.title = "有外部 Agent（MCP）连着 Vibepost：点开看它做了什么";

    if (refusedNotice) {
      refusedNotice.hidden = !(status.available && !status.enabled && refused);
    }

    settings.hidden = !status.available;
    enabledInput.checked = status.enabled;
    settingsState.textContent = !status.enabled ? "已关闭：外部 Agent 连不上" : connected ? `${status.clients} 个已连接` : "没有连接";

    const spec = clientSpec(status, activeClient);
    for (const tab of clientTabButtons) {
      tab.setAttribute("aria-pressed", String(tab.dataset.mcpClient === activeClient));
    }
    command.textContent = spec.payload;
    if (commandHint) {
      commandHint.textContent = spec.hint;
      commandHint.hidden = !spec.hint;
    }
    copyButton.title = spec.title;
    if (copyLabel) copyLabel.textContent = spec.button;

    logBox.hidden = !connected && !log.length;
    logDot.dataset.state = connected ? "busy" : "idle";
    logCount.textContent = log.length ? String(log.length) : "";
    logEmpty.hidden = log.length > 0;
    // 新的在上面
    logList.replaceChildren(...[...log].reverse().map((entry) => {
      const node = root.MediaCraftAI.actionLine(entry, () => mc.mcp.undo(entry.id));
      node.title = time(entry.at);
      return node;
    }));
  }

  for (const tab of clientTabButtons) {
    tab.addEventListener("click", () => {
      activeClient = tab.dataset.mcpClient || "claude";
      render();
    });
  }

  enabledInput.addEventListener("change", () => report(() => mc.mcp.setEnabled(enabledInput.checked)));
  copyButton.addEventListener("click", () => report(async () => {
    const status = await mc.mcp.status();
    const spec = clientSpec(status, activeClient);
    if (!spec.payload) throw new Error(spec.emptyError);
    await root.MediaCraftNative.copyText(spec.payload);
    appStatus.textContent = spec.copied;
  }));
  // 顶栏的提示：切到 AI 助手，展开外部 Agent 的操作
  indicator.addEventListener("click", () => {
    if (aiButton.getAttribute("aria-pressed") !== "true") aiButton.click();
    logBox.open = true;
    logBox.scrollIntoView({ block: "nearest" });
  });
  // 被拦截的外部连接提示：只打开 AI 设置并滚到开关位置，由用户显式决定是否开启
  refusedOpenBtn?.addEventListener("click", () => {
    if (aiButton.getAttribute("aria-pressed") !== "true") aiButton.click();
    if (aiSettings) aiSettings.open = true;
    settings.scrollIntoView({ block: "nearest" });
    enabledInput.focus({ preventScroll: true });
    server.dismissRefused?.();
  });
  refusedDismissBtn?.addEventListener("click", () => server.dismissRefused?.());

  server.on(render);
  render();
})(window);

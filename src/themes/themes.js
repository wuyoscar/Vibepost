// 主题注册表：主题只管卡片（ADR 0007，界面皮肤跟随系统）：一次选择决定
// 卡片结构（src/engine/structures.js 的 cardStructures）、卡片配色，以及字体选「跟随主题」时用的中文、英文、代码字体
// （src/themes/fonts.js 的字体 key）与可选的标题字体 titleFonts: { zh, en }（没有就同正文）。
// 每篇稿子记住自己的主题；配色（五个色块、配色库、色轮）是在主题配色上的单篇调整。
// 主题配色里的辅助色与衬底就是三色规则推出来的值（src/engine/colors.js 的 derive）：主题原来的样子不变，
// 只存了三色的旧稿子打开后也和主题配色一致。配色的方向：干净的浅底、利落的近黑正文、每个主题一个清楚的强调色。
// 加主题 = 这里登记一项（+ 需要时一份卡片结构），写上 group。主题面板按 GROUPS 的顺序分四组，组里照登记顺序：
// 简洁（白底黑线一路）、柔和（纸感、浅色、圆角）、有态度（撞色、深色、刊物感）、刊物（出版级网格、学术、画册、暗板）。每组四个，面板一组一行。
(function (root) {
  "use strict";

  const freeze = root.MediaCraftEngine.deepFreeze;

  const REGISTRY = freeze([
    {
      id: "notes",
      name: "备忘",
      label: "干净的随手记 · 黄色小签",
      group: "simple",
      structure: "notes",
      colors: { bg: "#ffffff", text: "#1c1c1e", accent: "#ffbd2e", secondary: "#1c1c1e", surface: "#e8e8e9" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
    },
    {
      id: "plain",
      name: "纯白",
      label: "白底黑线 · 极简",
      group: "simple",
      structure: "plain",
      colors: { bg: "#ffffff", text: "#111111", accent: "#111111", secondary: "#111111", surface: "#e7e7e7" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
    },
    {
      id: "ink",
      name: "纯黑",
      label: "黑底白线 · 极简",
      group: "simple",
      structure: "ink",
      colors: { bg: "#0c0c0c", text: "#e8e8e5", accent: "#e8e8e5", secondary: "#e8e8e5", surface: "#222222" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
    },
    // 报刊：书卷的结构只用黑白（强调色也是墨色：印章、引用的双线都成了黑的）
    {
      id: "press",
      name: "报刊",
      label: "黑白两色的报纸感，宋体与双线，适合新闻、评论",
      group: "simple",
      structure: "scroll",
      colors: { bg: "#ffffff", text: "#111111", accent: "#111111", secondary: "#111111", surface: "#e7e7e7" },
      fonts: { zh: "noto-serif-sc", en: "source-serif-4", code: "ibm-plex-mono" },
    },
    {
      id: "fresh",
      name: "清新",
      label: "奶油白底 · 圆角白卡片 · 粉与薄荷的小点缀",
      group: "soft",
      structure: "fresh",
      colors: { bg: "#fffaf3", text: "#3a3330", accent: "#f08a8a", secondary: "#3a3330", surface: "#ebe6e0" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
      titleFonts: { zh: "lxgw-wenkai", en: "lxgw-wenkai" },
    },
    {
      id: "journal",
      name: "手帐",
      label: "文楷 · 薄荷胶带 · 照片白边",
      group: "soft",
      structure: "journal",
      colors: { bg: "#fbf9f3", text: "#2a2825", accent: "#4ca585", secondary: "#2a2825", surface: "#e6e4de" },
      fonts: { zh: "lxgw-wenkai", en: "source-serif-4", code: "ibm-plex-mono" },
      titleFonts: { zh: "lxgw-wenkai", en: "lxgw-wenkai" },
    },
    {
      id: "glow",
      name: "柔光",
      label: "淡紫的柔和渐变",
      group: "soft",
      structure: "glow",
      colors: { bg: "#f5f3ff", text: "#25223d", accent: "#7a68ee", secondary: "#25223d", surface: "#e0deec" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
    },
    {
      id: "clay",
      name: "陶土",
      label: "淡蜜桃纸 · 衬线标题 · 珊瑚点缀",
      group: "soft",
      structure: "clay",
      colors: { bg: "#fff6f0", text: "#1d1b18", accent: "#e5704f", secondary: "#1d1b18", surface: "#e8e0da" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "ibm-plex-mono" },
      titleFonts: { zh: "noto-serif-sc", en: "source-serif-4" },
    },
    {
      id: "editorial",
      name: "杂志",
      label: "淡天蓝纸 · 全衬线 · 居中刊头",
      group: "bold",
      structure: "editorial",
      colors: { bg: "#f2f6fa", text: "#1b2430", accent: "#2f67b1", secondary: "#1b2430", surface: "#dde1e6" },
      fonts: { zh: "noto-serif-sc", en: "source-serif-4", code: "ibm-plex-mono" },
    },
    {
      id: "scroll",
      name: "书卷",
      label: "宣纸米底、宋体报头、朱砂一点，适合读书、观点、养生",
      group: "bold",
      structure: "scroll",
      colors: { bg: "#f6f1e6", text: "#2b2a28", accent: "#b4342f", secondary: "#2b2a28", surface: "#e2ddd3" },
      fonts: { zh: "noto-serif-sc", en: "source-serif-4", code: "ibm-plex-mono" },
    },
    {
      id: "poster",
      name: "撞色",
      label: "柠檬黄封面 · 黑色页眉条",
      group: "bold",
      structure: "poster",
      colors: { bg: "#fffdf5", text: "#111111", accent: "#ffe047", secondary: "#111111", surface: "#e7e5de" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
      titleFonts: { zh: "smiley-sans", en: "smiley-sans" },
    },
    {
      id: "neon",
      name: "电光",
      label: "深蓝底 · 一抹电蓝 · 等宽标签",
      group: "bold",
      structure: "neon",
      colors: { bg: "#0f172a", text: "#e6edf7", accent: "#4cc9ff", secondary: "#e6edf7", surface: "#252c3f" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
    },
    {
      id: "swiss",
      name: "网格",
      label: "瑞士网格 · 红线顶栏 · 直角排版",
      group: "publication",
      structure: "swiss",
      colors: { bg: "#f4f3ef", text: "#141414", accent: "#c92424", secondary: "#141414", surface: "#deddd9" },
      fonts: { zh: "noto-sans-sc", en: "ibm-plex-sans", code: "ibm-plex-mono" },
    },
    {
      id: "scholar",
      name: "学术",
      label: "学术简报 · 书签表格 · 蓝墨衬线",
      group: "publication",
      structure: "scholar",
      colors: { bg: "#fbfbfa", text: "#1c2430", accent: "#1e4b8f", secondary: "#1c2430", surface: "#e5e6e6" },
      fonts: { zh: "noto-serif-sc", en: "ibm-plex-serif", code: "ibm-plex-mono" },
    },
    {
      id: "linen",
      name: "亚麻",
      label: "亚麻纸感 · 细线画框 · 画册留白",
      group: "publication",
      structure: "linen",
      colors: { bg: "#f5f0e8", text: "#322b24", accent: "#7c5838", secondary: "#322b24", surface: "#e2dcd4" },
      fonts: { zh: "noto-serif-sc", en: "source-serif-4", code: "ibm-plex-mono" },
    },
    {
      id: "slate",
      name: "暗板",
      label: "墨松深底 · 衬线标题 · 低眩暗色",
      group: "publication",
      structure: "slate",
      colors: { bg: "#141a18", text: "#e6ece8", accent: "#52b788", secondary: "#e6ece8", surface: "#292f2d" },
      fonts: { zh: "noto-sans-sc", en: "inter", code: "jetbrains-mono" },
      titleFonts: { zh: "noto-serif-sc", en: "ibm-plex-serif" },
    },
  ]);

  // 主题面板里的四组：顺序就是面板里的顺序，每个主题的 group 对上一组；组内按 REGISTRY 的登记顺序
  const GROUPS = freeze([
    { id: "simple", name: "简洁" },
    { id: "soft", name: "柔和" },
    { id: "bold", name: "有态度" },
    { id: "publication", name: "刊物" },
  ]);

  // 没选过主题时新稿子用它；认不出的主题也按它
  const DEFAULT = "notes";

  // 定稿（v5 第 03 张票）之前的八个主题：换成最接近的新主题。colors 是那个主题当时的配色（背景、文字、强调；
  // 辅助与衬底是三色规则推的），稿子的配色和它一样（没调过）就换成新主题的配色，调过的保留。见 docs/storage.md。
  const RETIRED = freeze({
    white: { to: "plain", colors: { bg: "#ffffff", text: "#161616", accent: "#0043ce" } },
    gray: { to: "plain", colors: { bg: "#f4f4f4", text: "#161616", accent: "#007d79" } },
    paper: { to: "clay", colors: { bg: "#fbf7ef", text: "#3a3226", accent: "#b5562e" } },
    mist: { to: "glow", colors: { bg: "#e4ecf5", text: "#1e2a3a", accent: "#3b6ea8" } },
    sage: { to: "notes", colors: { bg: "#eef5f0", text: "#1f3329", accent: "#3e7d5a" } },
    night: { to: "ink", colors: { bg: "#161616", text: "#f4f4f4", accent: "#78a9ff" } },
    cyber: { to: "ink", colors: { bg: "#10141b", text: "#e8ecf1", accent: "#ff4d5a" } },
    waste: { to: "journal", colors: { bg: "#efe6d6", text: "#3b2f24", accent: "#a8522a" } },
  });

  const byId = new Map(REGISTRY.map((theme) => [theme.id, theme]));

  const has = (id) => byId.has(id);
  // 旧主题换成接替它的新主题，认不出的按默认主题
  const normalize = (id) => (has(id) ? id : RETIRED[id]?.to ?? DEFAULT);

  const same = (a, b) => String(a ?? "").toLowerCase() === String(b ?? "").toLowerCase();

  // 稿子（或每轮 AI 之前存的版本）的 { theme, colors, tunedColors } 用的是旧主题时，换成接替它的新主题：
  // 配色没调过（三色与旧主题的一样、没有单独调过的辅助或衬底，或者根本没存配色）就换成新主题的配色。
  // 返回要改的字段；不是旧主题时返回 null。
  function migrate(fields) {
    const retired = RETIRED[fields?.theme];
    if (!retired) return null;
    const colors = fields.colors ?? {};
    const untouched = ["bg", "text", "accent"].every((role) => colors[role] === undefined || same(colors[role], retired.colors[role]))
      && !(Array.isArray(fields.tunedColors) && fields.tunedColors.length);
    if (!untouched) return { theme: retired.to };
    return { theme: retired.to, colors: { ...byId.get(retired.to).colors }, tunedColors: [] };
  }

  root.MediaCraftThemes = {
    DEFAULT,
    list: () => REGISTRY,
    // 主题面板的分组，按面板里的顺序：[{ id, name }]；每个主题的 group 是其中一个 id
    groups: () => GROUPS,
    has,
    normalize,
    migrate,
    // 认不出的 id 按默认主题
    get: (id) => byId.get(normalize(id)),
  };
})(globalThis);

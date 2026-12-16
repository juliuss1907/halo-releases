(function () {
  var root = document.documentElement;
  function setLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
    try {
      localStorage.setItem("halo-lang", lang);
    } catch (e) {}
    document.title =
      lang === "vi"
        ? "Halo — Dynamic Island cho Linux và Windows"
        : "Halo — Dynamic Island for Linux and Windows";
    showVersion();
    render();
  }
  var saved = null;
  try {
    saved = localStorage.getItem("halo-lang");
  } catch (e) {}
  var initial = saved || ((navigator.language || "vi").toLowerCase().indexOf("vi") === 0 ? "vi" : "en");
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.getAttribute("data-set-lang"));
    });
  });

  var latest = null;
  function showVersion() {
    var el = document.getElementById("version");
    if (!latest || !latest.version) {
      el.textContent = "";
      return;
    }
    var vi = root.getAttribute("data-lang") === "vi";
    el.textContent =
      (vi ? "Phiên bản " : "Version ") + latest.version + (latest.date ? " · " + latest.date : "");
  }
  // latest.json is copied next to this page on every release; without it only the buttons show.
  if (location.protocol !== "file:")
    fetch("latest.json", { cache: "no-cache" })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (j) {
        latest = j;
        showVersion();
      })
      .catch(function () {});

  // Sample Halo's unit-mass damped springs for CSS and the Web Animations API.
  function spring(stiffness, damping, duration) {
    const decay = damping / 2;
    const frequency = Math.sqrt(stiffness - decay * decay);
    const samples = Array.from({ length: 31 }, (_, i) => {
      const time = (duration * i) / 30;
      const phase = frequency * time;
      const value = 1 - Math.exp(-decay * time) * (Math.cos(phase) + (decay * Math.sin(phase)) / frequency);
      return i === 30 ? 1 : value.toFixed(4);
    });
    return "linear(" + samples.join(",") + ")";
  }
  const motion = CSS.supports("animation-timing-function", "linear(0, 1)");
  if (motion) {
    root.style.setProperty("--resize", spring(230, 23, 0.48));
    root.style.setProperty("--corner", spring(230, 26, 0.45));
    root.style.setProperty("--glow", spring(220, 26, 0.36));
  }
  const switchTrack = motion ? spring(320, 22, 0.41) : "ease-out";
  const switchTab = motion ? spring(260, 30, 0.45) : "ease-out";
  const $ = (selector) => document.querySelector(selector);
  const t = (vi, en) => (root.lang === "vi" ? vi : en);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tabs = ["music", "calendar", "tray", "clip", "devices", "plans", "ai"];
  const activities = ["download", "volume", "agent", "waiting", "device", "low"];
  const scenes = ["idle", "pill", "music", "lyrics", ...tabs.slice(1), "osd", "notification", "live"];
  const labels = () => ({
    idle: t("Đồng hồ", "Clock"),
    pill: t("Đang phát", "Now playing"),
    music: "Media",
    lyrics: t("Lời", "Lyrics"),
    calendar: t("Lịch", "Calendar"),
    tray: t("Khay", "Tray"),
    clip: "Clipboard",
    devices: t("Thiết bị", "Devices"),
    plans: t("Gói", "Plans"),
    ai: "Agents",
    osd: "OSD",
    notification: t("Thông báo", "Notification"),
    live: "Live Activities",
    download: t("Tải xong", "Download"),
    volume: t("Âm lượng", "Volume"),
    agent: "OpenCode",
    waiting: t("Chờ duyệt", "Approval"),
    device: t("Tai nghe", "Headphones"),
    low: t("Pin yếu", "Low battery"),
  });
  // 24-unit equivalents of src/render/icons.rs.
  const paths = {
    music: "M14.88 17.28V4.8l4.8 2.4M15.6 17.76a2.64 2.64 0 1 1-5.28 0a2.64 2.64 0 1 1 5.28 0",
    calendar:
      "M6.24 5.28h11.52q2.88 0 2.88 2.88v9.6q0 2.88-2.88 2.88H6.24q-2.88 0-2.88-2.88v-9.6q0-2.88 2.88-2.88M3.36 10.56h17.28M8 2.4v4.8m8-4.8V7.2",
    tray: "M3.6 12.48v6.72h16.8v-6.72M12 3.36v11.04m-3.6-3.6 3.6 3.6 3.6-3.6",
    clip: "M9 4.32H5v16.32h14V4.32h-4M9 3h6v3H9z",
    devices: "M6.48 6.48l11.04 11.04L12 22.08V1.92l5.52 4.56L6.48 17.52",
    plans: "M4 17a8 8 0 0 1 16 0m-8 0 4-5",
    ai: "M7.5 8h9Q20 8 20 11.5v5q0 3.5-3.5 3.5h-9Q4 20 4 16.5v-5Q4 8 7.5 8M12 3.5V8M9.5 13.5V15m5-1.5V15M2 13v3m20-3v3",
    refresh: "M20 12a8 8 0 1 1-4-6.93l-1.46-5.46M16 5.07l-5.46 1.46",
    lyrics: "M3 5h18v12h-9l-5 4v-4H3zM7 9h10M7 13h6",
    pushpin: "M14 2 22 10H19L14 15V20L4 10H9L14 5Z M9 15 2 22",
    pop: "M12 5H4v15h15v-8M11 13 21 3m-7 0h7v7",
    sound: "M3 9h4l6-6v18l-6-6H3zM16 8q4 4 0 8m2-11q7 7 0 14",
    buds: "M4 16v-4a8 8 0 1 1 16 0v4M4 15h2v5H4zm14 0h2v5h-2z",
    mouse: "M6 9a6 6 0 1 1 12 0v6a6 6 0 1 1-12 0zM12 7v3",
    phone: "M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 19h2",
    prev: "M15 5l-7 7 7 7",
    next: "M9 5l7 7-7 7",
    down: "M6 9l6 6 6-6",
    skip: "M5.5 6.5 12 12 5.5 17.5zM12 6.5l6 5.5-6 5.5zM18 6v12",
    back: "M18.5 6.5 12 12l6.5 5.5zM12 6.5 6 12l6 5.5zM6 6v12",
    pause: "M6 5h3v14H6zm9 0h3v14h-3z",
    play: "M7 4l13 8-13 8z",
    star: "M12 2l3 7h7l-6 5 2 7-6-4-6 4 2-7-6-5h7z",
    trash: "M4 6h16M9 3h6M6 9l1 12h10l1-12",
    link: "M9 15l6-6m-5 10a5 5 0 0 1-7-7l4-4m7-3a5 5 0 0 1 7 7l-4 4",
    idle: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
    pill: "M2 8v8m5-12v16m5-12v8m5-10v12m5-10v8",
    live: "M2 13h5l3-10 4 18 3-8h5",
    check: "M5 12l5 5 9-10",
  };
  const icon = (name, size = 14) => {
    const solid = ["skip", "back", "play", "pause", "star", "sound", "music"].includes(name);
    return `<svg aria-hidden="true" style="width:${size}px;height:${size}px" viewBox="0 0 24 24"><path fill="${solid ? "currentColor" : "none"}" stroke-width="${solid ? 1.45 : 2}" d="${paths[name]}"/></svg>`;
  };
  const button = (key, body, label = "", active = null) =>
    `<button data-key="${key}" ${label ? `aria-label="${label}" title="${label}"` : ""} ${active === null ? "" : `aria-pressed="${active}"`}>${body}</button>`;
  const symbol = (key, name, label, size) => button(key, icon(name, size), label);
  const brand = (name) => `<i class="logo" aria-hidden="true">${logos[name]}</i>`;
  const clock = () => new Date().toTimeString().slice(0, 5);
  const time = (n) => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  const art = () => `<i class="art cover${track}"></i>`;
  const tracks = ["Nơi này có anh", "Một ngày bình yên", "Afterglow"];
  const speakers = () => ["Galaxy Buds2 Pro", t("Loa laptop", "Laptop speakers")];
  const files = ["Báo cáo Q3.pdf", "anh-bia.png", "demo.mp4", "notes.md", "backup.zip"];
  const pinned = new Set([3]),
    stored = new Set(files.keys()),
    connected = new Set([0, 1]);
  let track = 0,
    playing = true,
    seconds = 83,
    volume = 62,
    device = 0,
    bluetooth = true,
    filter = false,
    selected = -1,
    month = 0;
  let aside = 0,
    theme = 0,
    accent = 0,
    position = 1,
    fade = false;
  const lyricTimes = [40, 50, 60, 70, 80, 88, 96, 104, 112];
  const lines = [
    "Tiếng chim về bên phố",
    "Gió nhẹ qua bên thềm",
    "Mây trắng trôi thật êm",
    "Con đường xanh lá mới",
    "Ta bước qua ngày mới",
    "Đón nắng trên vai gầy",
    "Một ngày bình yên đến",
    "Nghe lòng mình thảnh thơi",
    "Giữ nụ cười trên môi",
  ];
  const currentLine = () => Math.max(0, lyricTimes.filter((n) => seconds >= n).length - 1);
  function lyrics(detached) {
    const index = currentLine();
    return `<div class="lines">${lines
      .map((line, i) => {
        const distance = i - index;
        if (Math.abs(distance) > (detached ? 4 : 1)) return "";
        if (!detached && i === 4 && !distance)
          return button("line4", `<span>${line}, nghe tiếng</span><span>gió thổi qua hàng cây</span>`, "", true);
        if (!detached && i === 3 && index === 4) line = lines[2];
        return button(
          "line" + i,
          `<span style="--distance:${Math.abs(distance)}">${line}</span>`,
          "",
          !distance,
        );
      })
      .join("")}</div>`;
  }
  const range = (key, label) =>
    `<input type="range" data-range="${key}" aria-label="${label}" min="0" max="${key === "seek" ? 260 : 100}" />`;
  const seek = () => range("seek", t("Tua", "Seek"));
  const volumeBar = () => range("volume", labels().volume);
  const transport = () =>
    symbol("back", "back", t("Bài trước", "Previous track"), 20) +
    symbol("toggle", playing ? "pause" : "play", playing ? t("Tạm dừng", "Pause") : t("Phát", "Play"), 16) +
    symbol("skip", "skip", t("Bài sau", "Next track"), 20);
  function player(detached, wide = false, title = tracks[track]) {
    return `<div class="player">${art()}<div class="track"><b>${title}</b><div>${track ? "Halo demo" : "Sơn Tùng M-TP"}</div>
    ${seek()}<div class="times"></div><div class="transport">${transport()}
    ${detached ? "" : button("lyrics", icon("lyrics", 13) + labels().lyrics, "", wide)}
    </div><div class="sound">${icon("sound")}${volumeBar()}${detached ? icon("sound", 18) : ""}</div></div></div>`;
  }
  function header(left, right = "") {
    return `<div class="bar"><div>${left}</div><time>${clock()}</time><div>${right}</div></div>`;
  }
  const spotify = '<span class="chip">Spotify ↗</span>';
  function floating(words) {
    const dock = symbol("dock", "pop", t("Gắn lại", "Dock"), 15);
    return words
      ? `<div class="bar">${art()}<div>Một ngày bình yên<br><small>Halo demo</small></div>${dock}</div>${lyrics(true)}${seek()}<div class="transport">${button("floating", icon("lyrics") + labels().lyrics)}${transport()}</div>`
      : `<div class="bar">${spotify}${dock}</div>${player(true)}<div class="row">${button("floating-lyrics", icon("lyrics") + labels().lyrics)}${speakers()[1]}</div>`;
  }
  function calendar() {
    const date = new Date(2026, 11 + month, 1),
      m = date.getMonth(),
      y = date.getFullYear();
    const first = (date.getDay() + 6) % 7;
    const cells = Math.ceil((first + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    const days = Array.from({ length: cells }, (_, i) => {
      const d = new Date(y, m, i - first + 1),
        n = d.getDate();
      return `<span class="${d.getMonth() !== m ? "muted" : !month && n === 12 ? "today" : !month && [9, 23].includes(n) ? "marked" : ""}">${n}</span>`;
    });
    return (
      header(
        t(`Tháng ${m + 1}, ${y}`, date.toLocaleDateString("en", { month: "long", year: "numeric" })),
        symbol("prev", "prev", t("Tháng trước", "Previous month")) +
          symbol("next", "next", t("Tháng sau", "Next month")),
      ) +
      `<div class="calendar"><div><em>${t("THỨ BẢY", "SATURDAY")}</em><div>12</div><i class="moon"></i> ${t("Mùng 4", "Lunar day 4")}<small>${t("tháng", "month")} 11 · Bính Ngọ</small></div>
    <div class="days">${
      t("T2 T3 T4 T5 T6 T7 CN", "Mo Tu We Th Fr Sa Su")
        .split(" ")
        .map((x) => "<b>" + x + "</b>")
        .join("") + days.join("")
    }</div></div>`
    );
  }
  function tray() {
    return (
      header(
        t("Khay file", "File tray") + `<small> · ${stored.size}</small>`,
        stored.size === files.length ? t("Kéo ra để thả vào app khác", "Drag out to another app") : "",
      ) +
      [true, false]
        .map(
          (inside) =>
            `<div class="files" data-zone="${inside}">${files
              .map((file, i) =>
                stored.has(i) === inside
                  ? `<button draggable="true" data-key="file${i}" title="${file}"><b style="color:${["#ff5a52", "#3ddc84", "#cc75ff", "#59acff", "#ffc94a"][i]}">${file.split(".")[1].toUpperCase()}</b><span>${file}</span></button>`
                  : "",
              )
              .join("")}</div>`,
        )
        .join("")
    );
  }
  function clipboard() {
    const clips = [
      t("Ảnh", "Image") + " 160×160",
      "#ff8800",
      "<b>github.com</b>/juliuss1907/halo",
      "Xin chào từ Halo⏎Một dòng mới",
    ];
    return (
      header(
        button("all", t("Tất cả", "All"), "", !filter) + button("pinned", t("Đã ghim", "Pinned"), "", filter),
        (selected >= 0 ? t("Đã sao chép", "Copied") : "‹　　 1/1　　 ›") +
          symbol("clear", "trash", t("Đặt lại", "Reset")),
      ) +
      clips
        .map((clip, i) =>
          filter && !pinned.has(i)
            ? ""
            : `<div class="cliprow">${button("copy" + i, `<i>${[art(), '<i class="swatch"></i>', icon("link", 18), "❞"][i]}</i><span>${clip}</span><small>${t("vừa xong", "just now")}</small>`)}
      ${button("pin" + i, icon("star"), pinned.has(i) ? t("Bỏ ghim", "Unpin") : t("Ghim", "Pin"), pinned.has(i))}</div>`,
        )
        .join("")
    );
  }
  function devices() {
    const names = ["Galaxy Buds2 Pro", "MX Master 3S", "Vivo X200 Pro", "Keychron K3", "JBL Flip 6"];
    return (
      header("Bluetooth", button("power", "<i></i>", "Bluetooth", bluetooth)) +
      `<div class="scroll devices">${bluetooth ? names.map((name, i) => button("connect" + i, icon(["buds", "mouse", "phone", "devices", "buds"][i], 16) + name + `<span>${connected.has(i) ? ["72%", "18%"][i] || t("Đã kết nối", "Connected") : t("Chưa kết nối", "Not connected")}</span>`, name, connected.has(i))).join("") : ""}</div>
      <div class="outputs">${button("speaker", icon("sound") + `<span>${speakers()[device]}</span>` + icon("down"))}${volumeBar()}<b></b></div>`
    );
  }
  // The sample month and daily bars are pinned to the same demo session.
  const plans = [
    ["Claude", "claude", "Pro", 15, 5],
    ["ChatGPT", "openai", "Plus", 69, 11],
    ["OpenCode", "opencode", "Go", 82, 45, 34],
    ["Gemini", "antigravity", "Antigravity", 92, 81],
    ["Claude & GPT", "antigravity", "Antigravity", null, 20],
    ["Cursor", "cursor", "Pro", 24, 83],
    ["Copilot", "githubcopilot", "Individual", 72],
  ];
  const color = (n) => (n > 80 ? "#ff5a52" : n >= 50 ? "#ffc94a" : "#3ddc84");
  const agents = [
    ["Claude Code", "claudecode", "1.5M", "14.3M", "#d97757", 0],
    ["OpenCode", "opencode", "840K", "8.3M", "#8cc4ff", 2],
    ["Grok", "grok", "588K", "5.8M", "#828489", null],
    ["Codex", "codex", "3.8M", "37.4M", "#a3a9b6", 1],
  ];
  function subscriptions({ plan, updated, empty }) {
    if (empty)
      return (
        header(t("Gói đăng ký", "Plans")) +
        `<div class="empty">${icon("plans", 22)}<b>${t("Chưa có gói nào đọc được", "No subscription data yet")}</b>${t("Bật gói trong Cài đặt › Agents", "Turn plans on in Settings › Agents")}</div>`
      );
    const [, , tier, ...usage] = plans[plan];
    const age =
      updated === plan ? t("vừa cập nhật", "updated now") : t("cập nhật 1 phút trước", "updated 1 min ago");
    const reset = new Date(Date.now() + 7810000).toTimeString().slice(0, 5);
    const windows =
      plan === 5
        ? ["Auto", "API"]
        : plan === 6
          ? ["Premium"]
          : [t("5 giờ", "5 hours"), t("Tuần", "Week"), t("Tháng", "Month")];
    return (
      header(t("Gói đăng ký", "Plans"), tier + " · " + age) +
      `<div class="chips">${plans.map(([name, logo, , ...values], i) => button("plan" + i, brand(logo) + (i === plan ? name : `<i style="background:${color(Math.max(...values))}"></i>`), name, i === plan)).join("")}
    ${symbol("refresh", "refresh", t("Làm mới", "Refresh"), 15)}</div>
    <div class="cards">${usage
      .map(
        (n, i) => `<div><b>${windows[i]}</b>
      <div><strong>${n === null ? "—" : n + "%"}</strong> ${n === null ? t("chờ số mới", "awaiting numbers") : t("đã dùng", "used")}</div>
      <div class="meter"><i style="width:${n || 0}%;background:${color(n)}"></i></div>
      ${n === null ? t("Vừa reset", "Just reset") : t("Reset vào ", "Resets at ") + (plan >= 5 ? "1/1" : [reset, t("T5 17/12", "17/12"), "6/1"][i])}</div>`,
      )
      .join("")}</div>`
    );
  }
  const localNumber = (n) => t(n.replace(".", ","), n);
  const totals = (i, detail = false) =>
    `${t("Hôm nay", "Today")} <b>${localNumber(agents[i][2])}</b> ${detail ? "　" : " ·  "} ${t("Tháng 12", "December")} <b>${localNumber(agents[i][3])}</b>`;
  function agentList({ detail, running }) {
    if (detail !== null) {
      const [name, logo, , , tint, id] = agents[detail];
      const values = [45, 33, 36, 39, 42, 36, 17, 10, 56, 46, 63, 50];
      const status = [
        "Edit app.rs · " + t("6 phút", "6 min"),
        "write main.rs · " + t("1 phút", "1 min"),
        "Online",
        "Offline",
      ][detail];
      const plan =
        id === null
          ? ""
          : button(
              "quota",
              `<em>●</em> ${plans[id][2]} · 5h ${plans[id][3]}% · ${t("tuần", "week")} ${plans[id][4]}%`,
            );
      return (
        header(button("ai", icon("prev") + brand(logo) + name)) +
        `<div class="summary">${plan}<em>● ${status}</em><div>${totals(detail, true)}</div></div>
        <div class="chart" style="--tint:${tint}">${Array.from({ length: 31 }, (_, i) => {
          const h = i < 12 ? values[(i + detail * 3) % 12] : 2;
          return `<div><i style="height:${h}px"></i>${[1, 5, 10, 12, 15, 20, 25, 31].includes(i + 1) ? i + 1 : ""}</div>`;
        }).join("")}</div>`
      );
    }
    return (
      header(
        "Agents",
        running
          ? t("2 đang chạy", "2 running")
          : t("1 đang chạy · 1 chờ duyệt", "1 running · 1 needs approval"),
      ) +
      `<div class="scroll agents">${agents
        .map(([name, logo], i) =>
          button(
            "detail" + i,
            `${brand(logo)}<div><b>${name}</b> ${[running ? "<em>● Edit app.rs</em>" : t('<em class="waiting">⚠ Chờ duyệt · Bash</em>', '<em class="waiting">⚠ Needs approval · Bash</em>'), "<em>● write main.rs</em>", "CLI", ""][i]}
        <div>${totals(i)}</div></div><span>${i === 3 ? "●  Offline" : "●  Online"}</span>`,
          ),
        )
        .join("")}</div>`
    );
  }
  // Halo only adds the AI tabs when providers are detected.
  const visibleTabs = (state) => (state.hasAgents ? tabs : tabs.slice(0, 5));
  function expanded(state) {
    const { view } = state;
    const active = view === "lyrics" ? "music" : view;
    let content;
    if (active === "music") {
      const wide = view === "lyrics";
      const title =
        wide && state.variant === "long"
          ? "Một ngày bình yên trên những con đường dài dẫn về thành phố bên kia đồi"
          : tracks[track];
      const body =
        state.variant === "plain"
          ? `<div class="plain">${[2, 4, 5].map((i) => "<div>" + lines[i] + "</div>").join("")}</div>`
          : state.variant === "instrumental"
            ? `<div class="instrumental">${t("Nhạc không lời", "Instrumental")}</div>`
            : lyrics(false);
      content =
        header(
          spotify,
          button("speaker", icon("buds") + speakers()[device]) +
            symbol("floating", "pop", t("Tách trình phát", "Pop out"), 15),
        ) + player(false, wide, title) + (wide ? `<div class="words">${body}</div>` : "");
    } else
      content = { calendar, clip: clipboard, tray, devices, plans: subscriptions, ai: agentList }[view](
        state,
      );
    const pinLabel = state.islandPinned ? t("Bỏ ghim", "Unpin") : t("Ghim đảo", "Pin island");
    return `<div class="panel">${content}</div><div class="tabs">${visibleTabs(state)
      .map((id) =>
        button(
          id,
          icon(id) + (active === id ? `<span>${labels()[id]}</span>` : ""),
          labels()[id],
          id === active,
        ),
      )
      .join("")}</div>${button("island-pin", icon("pushpin"), pinLabel, state.islandPinned)}`;
  }
  const waveform = () =>
    `<i class="wave ${playing ? "playing" : ""}">${[12, 9, 8, 14, 7].map((h) => `<i style="height:${playing ? h : 3}px"></i>`).join("")}</i>`;
  const song = () => art() + tracks[track] + waveform();
  const ring = (n) => `<i class="ring" style="--amount:${n}%"></i>`;
  function compact(view) {
    switch (view) {
      case "idle":
        return `${t("T7", "Sat")} 12<time>${clock()}</time>`;
      case "pill":
        return `<time>${clock()}</time>${song()}`;
      case "osd":
        return `${icon("sound", 20)}<span class="meter"><i style="width:${volume}%"></i></span>${volume}%`;
      case "notification":
        return `<b>T</b><span>Minh Anh<small>Telegram · ${t("bây giờ", "now")}</small><span>Tối nay đi cà phê không? ☕ Mình đặt bàn lúc 8h nhé</span></span>`;
      case "download":
        return `${icon("check", 20)}Bao-cao-Q3.pdf <small>${t("đã tải xong", "finished")}</small><b>PDF</b>`;
      case "volume":
        return icon("sound", 18) + song() + ring(volume);
      case "agent":
        return brand("opencode") + "<span>OpenCode<small>write main.rs</small></span><small>2×</small>";
      case "waiting":
        return brand("claudecode") + song() + "<b>!</b>";
      default: {
        const level = view === "low" ? 18 : 85;
        return icon("buds", 20) + `Galaxy Buds2 Pro<span>${level}%</span>` + ring(level);
      }
    }
  }
  const widths = { idle: 168, pill: 320, osd: 300, notification: 380, aside: 72 };
  const rims = { download: "#3ddc84", osd: "#8cc4ff", volume: "#8cc4ff", waiting: "#ff9f43", low: "#ff5a52" };
  const mediaViews = ["music", "lyrics", "floating", "floating-lyrics", "pill", "agent", "device"];
  const hero = $("#island");
  const stories = Array.from(document.querySelectorAll(".example"));
  const surfaces = [hero, ...stories, $("#mini")];
  const states = ["music", "music", "clip", "ai", "idle", "osd", "pill"].map((view) => ({
    view,
    hasAgents: view === "ai",
    detail: null,
    plan: 0,
    last: "music",
    islandPinned: false,
  }));
  const expandedView = (v) => tabs.includes(v) || v === "lyrics";
  const detached = (v) => v.startsWith("floating");
  function paint(el, state) {
    const { view } = state;
    const full = expandedView(view),
      card = detached(view);
    const width = view === "lyrics" ? 720 : full ? 440 : card ? 300 : widths[view] || 352;
    const height = full
      ? 212
      : card
        ? 520
        : view === "notification"
          ? 72
          : view === "idle"
            ? 34
            : view === "aside"
              ? 5
              : 36;
    const rim =
      (view === "download" && state.done ? "transparent" : rims[view]) ||
      (view === "ai" && state.detail === null && !state.running
        ? "#ff9f43"
        : mediaViews.includes(view) && playing
          ? "#7833e6"
          : "transparent");
    const island = el.querySelector(".native");
    island.dataset.view = view;
    fitStage(el);
    island.className = "native " + (full ? "expanded" : card ? "floating" : "compact");
    island.style.cssText = `width:${width}px;height:${height}px;border-radius:${Math.min(32, height / 2, view === "notification" || card ? 26 : 32)}px;--rim:${rim}`;
    island.innerHTML = full
      ? expanded(state)
      : card
        ? floating(view === "floating-lyrics")
        : view === "aside"
          ? ""
          : button("expand", compact(view), t("Mở Halo", "Open Halo"));
    const quota = el.querySelector(".quota");
    quota.innerHTML = ["agent", "waiting"].includes(view)
      ? button(
          "quota",
          plans[view === "agent" ? 2 : 0]
            .slice(3, 5)
            .map(
              (n, i) => `<i style="background:${color(n)}"></i>${i ? t("tuần", "week") : "5h"} <b>${n}%</b>`,
            )
            .join(" · "),
        )
      : "";
    el.querySelector(".stage").style.setProperty("--size", width + "px");
    el.querySelector(".stage").style.setProperty("--height", height + "px");
    const list = island.querySelector(".scroll");
    if (list) {
      const edges = () => {
        const height = list.clientHeight;
        const ratio = height / list.scrollHeight;
        list.parentElement.style.setProperty("--thumb", height * ratio + "px");
        list.parentElement.style.setProperty("--offset", list.scrollTop * ratio + "px");
        list.style.setProperty("--top", list.scrollTop > 0 ? "18px" : "0px");
        list.style.setProperty(
          "--bottom",
          list.scrollTop + list.clientHeight < list.scrollHeight - 1 ? "24px" : "0px",
        );
      };
      if (list.scrollHeight > list.clientHeight) list.insertAdjacentHTML("afterend", '<i class="rail"></i>');
      list.onscroll = edges;
      list.scrollTop = state.scroll || 0;
      edges();
    }
  }
  const colors = ["#8cc4ff", "#ffb077", "#72edc1"];
  function controls() {
    const { view } = states[0],
      open = expandedView(view) || detached(view);
    $("#scenes").innerHTML = scenes
      .map((id) =>
        button(
          id,
          icon({ osd: "sound", notification: "lyrics" }[id] || id, 17) +
            (id === "ai" ? "AI Agents" : labels()[id]),
          "",
          view === id || (id === "live" && activities.includes(view)),
        ),
      )
      .join("");
    $("#hint").innerHTML = activities.includes(view)
      ? activities.map((id) => button(id, labels()[id], "", view === id)).join("")
      : button(
          open ? "collapse" : "expand",
          open
            ? t("Thử chuyển tab hoặc thu gọn ↑", "Try switching tabs or collapse ↑")
            : t("Chạm để mở Halo ↑", "Tap to open Halo ↑"),
        );
    if (states[0].islandPinned && open)
      $("#hint").innerHTML = button("island-pin", t("Bỏ ghim", "Unpin"));
    if (view === "lyrics") {
      const modes = [
        ["synced", t("Đồng bộ", "Synced")],
        ["plain", t("Lời thường", "Plain")],
        ["instrumental", t("Không lời", "Instrumental")],
        ["long", t("Tên dài", "Long title")],
      ];
      $("#hint").insertAdjacentHTML(
        "afterbegin",
        modes.map(([id, label]) => button(id, label, "", (states[0].variant || "synced") === id)).join(""),
      );
    }
    if (view === "plans")
      $("#hint").insertAdjacentHTML(
        "afterbegin",
        button("empty", t("Chưa có dữ liệu", "No data"), "", !!states[0].empty),
      );
    if (view === "ai" && states[0].detail === null)
      $("#hint").insertAdjacentHTML(
        "afterbegin",
        button("running", t("Cả hai đang chạy", "Both running"), "", !!states[0].running),
      );
    stories[3].dataset.aside = aside;
    stories[3].querySelector(".extras").innerHTML = button(
      "aside",
      [t("Phóng to cửa sổ", "Maximize window"), t("Tải xong", "Finish download"), t("Đặt lại", "Reset")][
        aside
      ],
    );
    const preview = stories[4];
    preview.dataset.theme = theme;
    preview.style.setProperty("--accent", colors[accent]);
    preview.classList.toggle("fade", fade);
    preview.querySelector(".stage").style.alignSelf = ["start", "center", "end"][position];
    preview.querySelector(".extras").innerHTML = `<div class="options">
      ${[t("Mực", "Ink"), t("Sáng", "Light"), t("Kính", "Glass")].map((s, i) => button("theme" + i, s, "", i === theme)).join("")}
      <div>${colors.map((c, i) => button("color" + i, `<i style="background:${c}"></i>`, t("Màu ", "Color ") + c, i === accent)).join("")}</div>
      ${[t("Trái", "Left"), t("Giữa", "Center"), t("Phải", "Right")].map((s, i) => button("pos" + i, s, "", i === position)).join("")}
      ${button("fade", t("Mờ dần", "Fade"), "", fade)}</div>`;
  }
  function sync() {
    document.querySelectorAll("[data-range]").forEach((el) => {
      const n = el.dataset.range === "seek" ? seconds : volume;
      el.value = n;
      el.style.setProperty("--fill", (n / el.max) * 100 + "%");
    });
    document
      .querySelectorAll(".times")
      .forEach(
        (el) =>
          (el.innerHTML = `<span>${time(seconds)}</span><span>-${time(Math.max(0, 259 - seconds))}</span>`),
      );
    document.querySelectorAll(".outputs b").forEach((el) => (el.textContent = volume + "%"));
    document.querySelectorAll(".lines").forEach((el) => {
      const i = currentLine(),
        end = lyricTimes[i + 1] || 120;
      const progress = Math.max(0, Math.min(1, (seconds - lyricTimes[i]) / (end - lyricTimes[i])));
      el.style.setProperty("--sung", progress * 100 + "%");
      // Advance across both rows in reading order, matching the native karaoke clip.
      const rows = el.querySelectorAll('[aria-pressed="true"] span');
      if (rows.length > 1) {
        let remaining = Array.from(rows).reduce((sum, row) => sum + row.offsetWidth, 0) * progress;
        for (const row of rows) {
          row.style.setProperty("--sung", Math.max(0, Math.min(row.offsetWidth, remaining)) + "px");
          remaining -= row.offsetWidth;
        }
      }
    });
    document.querySelectorAll(".native time").forEach((el) => (el.textContent = clock()));
  }
  function render() {
    const focus = document.activeElement,
      scope = focus.closest("#island,#hint,#scenes,.example,#mini");
    surfaces.forEach((el, i) => paint(el, states[i]));
    controls();
    sync();
    if (scope) {
      const key = focus.dataset.key,
        range = focus.dataset.range;
      const next =
        scope.querySelector(range ? `[data-range="${range}"]` : `[data-key="${key}"]`) ||
        scope.querySelector(".tabs [aria-pressed=true],button");
      next?.focus({ preventScroll: true });
    }
    schedule();
  }
  let hoverTimer,
    closeOnLeave = false;
  // Temporary previews share one deadline per island. A settled pin has no timer.
  function finishPreview(el, state) {
    const view = state.view;
    clearTimeout(state.doneTimer);
    state.doneTimer = setTimeout(() => {
      if (state.view !== view) return;
      if (view === "download") {
        state.done = true;
        el.querySelector(".native").style.setProperty("--rim", "transparent");
      } else {
        state.view = state.last;
        render();
      }
    }, { download: 1500, osd: 1600, notification: 4500 }[view]);
  }
  function activate(key, index = 0, scenario = false) {
    const state = states[index],
      before = state.view,
      el = surfaces[index];
    const n = Number(key.slice(-1));
    const prior = el.querySelector(".panel");
    const previousWidths = Array.from(el.querySelectorAll(".tabs button"), (button) => button.offsetWidth);
    if (state.islandPinned && key === "collapse") return;
    if (!index) {
      clearTimeout(hoverTimer);
      closeOnLeave = false;
    }
    if (!scenario && key === "lyrics" && before === "lyrics") key = "music";
    if (key === "island-pin") {
      state.islandPinned = !state.islandPinned;
      render();
      if (!index && !state.islandPinned) {
        closeOnLeave = true;
        if (!island.matches(":hover")) scheduleCollapse();
      }
      return;
    }
    // A demo banner temporarily covers the selected tab without resetting its contents.
    if (state.islandPinned && (key === "notification" || key === "osd")) {
      state.view = key;
      finishPreview(el, state);
      render();
      return;
    }
    if (scenario) {
      state.running = false;
      state.variant = "synced";
      state.empty = false;
      if (key === "lyrics") {
        track = 1;
        seconds = 83;
      }
      if (key === "music" || key === "pill") {
        track = 0;
        seconds = 83;
      }
      if (key === "plans") state.plan = 0;
      state.detail = null;
    }
    if (key === "live") {
      track = 0;
      key = "download";
    }
    if (key === "dock") key = state.islandPinned ? state.last : "music";
    if (key === "collapse") key = playing ? "pill" : "idle";
    if (key === "expand") {
      if (before === "waiting" || before === "agent") state.running = before === "agent";
      key = before === "waiting" || before === "agent" ? "ai" : state.last;
    }
    if (key === "quota") {
      state.empty = false;
      state.plan = state.detail === null ? (before === "agent" ? 2 : 0) : agents[state.detail][5];
      key = "plans";
    }
    if (expandedView(key) || detached(key) || activities.includes(key) || scenes.includes(key)) {
      if (scenario) state.hasAgents = false;
      if (key === "plans" || key === "ai") state.hasAgents = true;
      if (key === "lyrics" && before === "music") state.variant = "synced";
      state.view = key;
      if (expandedView(key)) state.last = key;
      if (key === "ai") state.detail = null;
      if (key !== "ai" || before !== "ai") state.scroll = 0;
    } else if (key.startsWith("detail")) {
      state.scroll = el.querySelector(".scroll").scrollTop;
      state.detail = n;
    } else if (key.startsWith("plan")) state.plan = n;
    else if (key.startsWith("line")) seconds = lyricTimes[n];
    else if (key.startsWith("pin") && key !== "pinned") pinned.has(n) ? pinned.delete(n) : pinned.add(n);
    else if (key.startsWith("copy")) selected = n;
    else if (key.startsWith("file")) stored.has(n) ? stored.delete(n) : stored.add(n);
    else if (key.startsWith("connect")) {
      state.scroll = el.querySelector(".scroll").scrollTop;
      connected.has(n) ? connected.delete(n) : connected.add(n);
    } else if (key.startsWith("theme")) theme = n;
    else if (key.startsWith("color")) accent = n;
    else if (key.startsWith("pos")) position = n;
    else
      switch (key) {
        case "synced":
        case "plain":
        case "instrumental":
        case "long":
          state.variant = key;
          break;
        case "empty":
          state.empty = !state.empty;
          break;
        case "running":
          state.running = !state.running;
          break;
        case "fade":
          fade = !fade;
          if (!expandedView(state.view)) state.view = "devices";
          break;
        case "aside":
          aside = (aside + 1) % 3;
          state.view = ["idle", "aside", "download"][aside];
          break;
        case "refresh":
          state.updated = state.plan;
          break;
        case "toggle":
          playing = !playing;
          break;
        case "speaker":
          device = 1 - device;
          break;
        case "power":
          bluetooth = !bluetooth;
          break;
        case "prev":
        case "next":
          month += key === "next" ? 1 : -1;
          break;
        case "all":
        case "pinned":
          filter = key === "pinned";
          selected = -1;
          break;
        case "clear":
          selected = -1;
          filter = false;
          pinned.clear();
          pinned.add(3);
          break;
        case "skip":
        case "back":
          track = (track + (key === "skip" ? 1 : 2)) % tracks.length;
          seconds = 0;
          break;
      }
    if (state.view === "download") {
      state.done = false;
      finishPreview(el, state);
    }
    render();
    if (reduced.matches) return;
    if (key === "refresh")
      el.querySelector('[data-key="refresh"] svg').animate(
        [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }],
        800,
      );
    if (key === "skip" || key === "back")
      el.querySelector(".art")?.animate(
        [
          { transform: `translateX(${key === "skip" ? 60 : -60}px)`, opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 410, easing: switchTrack },
      );
    const panel = el.querySelector(".panel");
    if (prior && panel && before !== state.view) {
      const pos = (v) => tabs.indexOf(v === "lyrics" ? "music" : v);
      const dx = Math.sign(pos(state.view) - pos(before)) * 440;
      if (!dx) {
        if (before === "lyrics") {
          const words = prior.querySelector(".words");
          if (words) {
            words.inert = true;
            panel.append(words);
            words.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: "forwards" });
            setTimeout(() => words.remove(), 500);
          }
        }
        return;
      }
      el.querySelectorAll(".tabs button").forEach((button, i) => {
        const w = previousWidths[i] || 30;
        if (w !== button.offsetWidth)
          button.animate([{ width: w + "px" }, { width: button.offsetWidth + "px" }], {
            duration: 450,
            easing: switchTab,
          });
      });
      prior.inert = true;
      panel.after(prior);
      const options = { duration: 450, easing: switchTab };
      prior.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: `translateX(${-dx}px)`, opacity: 0 },
        ],
        options,
      ).onfinish = () => prior.remove();
      panel.animate(
        [
          { transform: `translateX(${dx}px)`, opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        options,
      );
    }
  }
  const surfaceIndex = (target) => Math.max(0, surfaces.indexOf(target.closest(".example,#island,#mini")));
  document.addEventListener("click", (e) => {
    const key = e.target.closest("[data-key]")?.dataset.key;
    if (!key) return;
    if (e.target.closest("#mini")) {
      activate("music");
      $("#play").scrollIntoView({ block: "center" });
      hero.querySelector("button").focus({ preventScroll: true });
    } else {
      const scenario = !!e.target.closest("#scenes");
      activate(key, surfaceIndex(e.target), scenario);
      // Keep both the island and the scenario picker reachable on short screens.
      if (scenario && $("#play").getBoundingClientRect().top < 0)
        $("#play").scrollIntoView({ block: "nearest" });
    }
  });
  document.addEventListener("input", (e) => {
    if (!e.target.dataset.range) return;
    if (e.target.dataset.range === "volume") {
      volume = +e.target.value;
      surfaces.forEach((el, i) => {
        if (["osd", "volume"].includes(states[i].view)) paint(el, states[i]);
      });
    } else {
      seconds = +e.target.value;
      updateLines();
    }
    sync();
  });
  function fitStage(el) {
    const style = getComputedStyle(el);
    const available = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const wide = el.querySelector(".native").dataset.view === "lyrics";
    (el === hero ? el.parentElement : el).style.setProperty(
      "--scale", Math.max(0, Math.min(1, (available - 12) / (wide ? 732 : 452))),
    );
  }
  const resize = new ResizeObserver((entries) => {
    for (const { target } of entries) fitStage(target);
  });
  surfaces.forEach((el, i) => {
    el.innerHTML =
      '<div class="stage"><div class="native"></div><div class="quota"></div></div><div class="extras"></div>';
    resize.observe(el);
    let touch, drag;
    el.addEventListener(
      "touchstart",
      (e) => {
        touch = e.target.closest("input,[draggable]") ? null : e.touches[0];
      },
      { passive: true },
    );
    el.addEventListener("touchend", (e) => {
      if (!touch || !expandedView(states[i].view)) return;
      const end = e.changedTouches[0],
        dx = end.clientX - touch.clientX;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - touch.clientY) * 2) {
        const tabs = visibleTabs(states[i]);
        const current = Math.max(0, tabs.indexOf(states[i].view));
        activate(tabs[(current + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length], i);
      }
    });
    el.addEventListener("dragstart", (e) => {
      if (e.target.draggable) {
        el.classList.add("dragging");
        drag = e.target.dataset.key;
        e.dataTransfer.setData("text/plain", files[+drag.slice(-1)]);
      }
    });
    function endDrag() {
      drag = null;
      el.classList.remove("dragging");
    }
    el.addEventListener("dragend", endDrag);
    el.addEventListener("dragover", (e) => {
      if (drag) e.preventDefault();
    });
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      const zone = e.target.closest("[data-zone]");
      if (zone && drag && stored.has(+drag.slice(-1)) !== (zone.dataset.zone === "true")) activate(drag, i);
      endDrag();
    });
  });
  const island = hero.querySelector(".native");
  island.addEventListener("pointerenter", () => {
    clearTimeout(hoverTimer);
    hoverTimer = null;
  });
  island.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && ["pill", "idle"].includes(states[0].view) && !hoverTimer) {
      hoverTimer = setTimeout(() => {
        activate("expand");
        closeOnLeave = true;
      }, 250);
    }
  });
  function scheduleCollapse() {
    clearTimeout(hoverTimer);
    if (closeOnLeave && !states[0].islandPinned)
      hoverTimer = setTimeout(() => {
        if (!island.querySelector(":focus-visible")) activate("collapse");
      }, 350);
  }
  island.addEventListener("pointerleave", scheduleCollapse);
  $(".hero").addEventListener("keydown", (e) => {
    if (e.key === "Escape" && e.target.closest("#play,#scenes")) {
      activate("collapse");
      island.querySelector("button").focus({ preventScroll: true });
    }
  });
  function updateLines() {
    document.querySelectorAll(".lines").forEach((el) => {
      if (el.querySelector("[aria-pressed=true]")?.dataset.key === "line" + currentLine()) return;
      const focus = el.contains(document.activeElement),
        parent = el.parentElement;
      el.outerHTML = lyrics(!!el.closest(".floating"));
      if (focus) parent.querySelector(".lines [aria-pressed=true]")?.focus({ preventScroll: true });
    });
  }
  const visible = new Set();
  let tick;
  function schedule() {
    clearTimeout(tick);
    if (!visible.size || document.hidden || !playing || reduced.matches) return;
    tick = setTimeout(() => {
      seconds = (seconds + 1) % 260;
      updateLines();
      sync();
      schedule();
    }, 1000);
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
    schedule();
  });
  surfaces.forEach((el) => observer.observe(el));
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        e.target.classList.add("shown");
        reveal.unobserve(e.target);
      }
  });
  /* MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
  const logos = {
    claude: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"></path></svg>`,
    claudecode: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"></path></svg>`,
    opencode: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M16 6H8v12h8V6zm4 16H4V2h16v20z"></path></svg>`,
    openai: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"></path></svg>`,
    grok: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"></path></svg>`,
    antigravity: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z"></path></svg>`,
    cursor: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z"></path></svg>`,
    githubcopilot: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M19.245 5.364c1.322 1.36 1.877 3.216 2.11 5.817.622 0 1.2.135 1.592.654l.73.964c.21.278.323.61.323.955v2.62c0 .339-.173.669-.453.868C20.239 19.602 16.157 21.5 12 21.5c-4.6 0-9.205-2.583-11.547-4.258-.28-.2-.452-.53-.453-.868v-2.62c0-.345.113-.679.321-.956l.73-.963c.392-.517.974-.654 1.593-.654l.029-.297c.25-2.446.81-4.213 2.082-5.52 2.461-2.54 5.71-2.851 7.146-2.864h.198c1.436.013 4.685.323 7.146 2.864zm-7.244 4.328c-.284 0-.613.016-.962.05-.123.447-.305.85-.57 1.108-1.05 1.023-2.316 1.18-2.994 1.18-.638 0-1.306-.13-1.851-.464-.516.165-1.012.403-1.044.996a65.882 65.882 0 00-.063 2.884l-.002.48c-.002.563-.005 1.126-.013 1.69.002.326.204.63.51.765 2.482 1.102 4.83 1.657 6.99 1.657 2.156 0 4.504-.555 6.985-1.657a.854.854 0 00.51-.766c.03-1.682.006-3.372-.076-5.053-.031-.596-.528-.83-1.046-.996-.546.333-1.212.464-1.85.464-.677 0-1.942-.157-2.993-1.18-.266-.258-.447-.661-.57-1.108-.32-.032-.64-.049-.96-.05zm-2.525 4.013c.539 0 .976.426.976.95v1.753c0 .525-.437.95-.976.95a.964.964 0 01-.976-.95v-1.752c0-.525.437-.951.976-.951zm5 0c.539 0 .976.426.976.95v1.753c0 .525-.437.95-.976.95a.964.964 0 01-.976-.95v-1.752c0-.525.437-.951.976-.951zM7.635 5.087c-1.05.102-1.935.438-2.385.906-.975 1.037-.765 3.668-.21 4.224.405.394 1.17.657 1.995.657h.09c.649-.013 1.785-.176 2.73-1.11.435-.41.705-1.433.675-2.47-.03-.834-.27-1.52-.63-1.813-.39-.336-1.275-.482-2.265-.394zm6.465.394c-.36.292-.6.98-.63 1.813-.03 1.037.24 2.06.675 2.47.968.957 2.136 1.104 2.776 1.11h.044c.825 0 1.59-.263 1.995-.657.555-.556.765-3.187-.21-4.224-.45-.468-1.335-.804-2.385-.906-.99-.088-1.875.058-2.265.394zM12 7.615c-.24 0-.525.015-.84.044.03.16.045.336.06.526l-.001.159a2.94 2.94 0 01-.014.25c.225-.022.425-.027.612-.028h.366c.187 0 .387.006.612.028-.015-.146-.015-.277-.015-.409.015-.19.03-.365.06-.526a9.29 9.29 0 00-.84-.044z"></path></svg>`,
    codex: `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393zm5.446 6.24a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z"></path></svg>`,
  };
  document.querySelectorAll("article").forEach((el) => reveal.observe(el));
  setLang(initial === "vi" ? "vi" : "en");
})();

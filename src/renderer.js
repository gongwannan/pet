const ASSET_BASE = "../assets/grass_cow_pet/";
const PET_BASE_SIZE = 205;
const WINDOW_MARGIN = 10;
const BUBBLE_MIN_WIDTH = 86;
const BUBBLE_MAX_WIDTH = 220;
const BUBBLE_IMAGE_SIZE = 32;
const BUBBLE_GAP_X = 6;
const BUBBLE_PADDING_X = 16;
const BUBBLE_PADDING_Y = 12;
const BUBBLE_LINE_HEIGHT = 15;
const BUBBLE_GAP = 8;
const QUOTE_HEIGHT = 28;
const QUOTE_GAP = 2;
const QUOTE_MIN_WIDTH = 112;
const QUOTE_MAX_WIDTH = 200;
const SETTINGS_MIN_WIDTH = 240;
const ACTIVE_IDLE_DELAY = [9000, 18000];
const QUIET_IDLE_DELAY = [24000, 45000];
const EGG_DELAY = [45000, 90000];
const QUOTE_PRESETS = new Set([
  "SPY.US",
  "QQQ.US",
  "DIA.US",
  "IWM.US",
  "VTI.US",
  "BTCUSD",
  "ETH.V"
]);
const CRYPTO_SYMBOL_ALIASES = new Map([
  ["BTC", "BTCUSD"],
  ["BTCUSD", "BTCUSD"],
  ["BTC/USD", "BTCUSD"],
  ["XBTUSD", "BTCUSD"],
  ["ETH", "ETH.V"],
  ["ETHUSD", "ETH.V"],
  ["ETH/USD", "ETH.V"]
]);

const assets = {
  idle: [
    "idle_stand_daze.png",
    "idle_head_tilt_blink.png",
    "move_sway.png",
    "fun_wink.png",
    "fun_ear_wiggle.png"
  ],
  sleep: ["idle_sleep_prone.png", "idle_lazy_lie.png", "special_ball.png"],
  move: [
    "move_walk.png",
    "move_tiny_run.png",
    "move_jump.png",
    "special_peek.png"
  ],
  hover: [
    "idle_head_tilt_blink.png",
    "fun_tail_wag.png",
    "emotion_shy_blush.png",
    "emotion_surprised.png",
    "fun_ear_wiggle.png"
  ],
  click: [
    "emotion_laugh.png",
    "fun_v_sign.png",
    "emotion_nuzzle.png",
    "fun_scratch.png",
    "meme_proud_victory.png"
  ],
  doubleClick: ["move_jump.png", "meme_star_excited.png", "meme_dizzy.png"],
  drag: ["emotion_wronged_pout.png", "meme_crying.png"],
  angry: ["emotion_angry_puff.png", "special_sweat.png"],
  ignored: [
    "emotion_wronged_pout.png",
    "meme_no_energy.png",
    "meme_question.png"
  ],
  eggs: [
    "fun_eat_grass.png",
    "special_sunbathe.png",
    "special_fart.png",
    "fun_yawn.png",
    "special_peek.png",
    "meme_singing_mic.png",
    "meme_smug_side_eye.png",
    "meme_snack_time.png",
    "meme_heart_eyes.png"
  ],
  memes: [
    "meme_singing_mic.png",
    "meme_smug_side_eye.png",
    "meme_heart_eyes.png",
    "meme_crying.png",
    "meme_dizzy.png",
    "meme_question.png",
    "meme_snack_time.png",
    "meme_star_excited.png",
    "meme_no_energy.png",
    "meme_proud_victory.png"
  ]
};

const labels = {
  "emotion_laugh.png": "哞哞开心",
  "fun_v_sign.png": "草地牛比耶",
  "emotion_nuzzle.png": "贴贴一下",
  "emotion_angry_puff.png": "点太多啦",
  "emotion_surprised.png": "咦？发现你了",
  "emotion_wronged_pout.png": "怎么不理我",
  "fun_ear_wiggle.png": "耳朵接收信号中",
  "fun_scratch.png": "挠挠更舒服",
  "fun_wink.png": "眨眼发送成功",
  "meme_crying.png": "委屈爆棚",
  "meme_dizzy.png": "转到晕乎乎",
  "meme_heart_eyes.png": "深情凝视",
  "meme_question.png": "小牛疑惑",
  "meme_singing_mic.png": "严肃献唱",
  "meme_smug_side_eye.png": "偷偷得意",
  "meme_snack_time.png": "吃瓜草地牛",
  "meme_proud_victory.png": "胜利臭美",
  "special_fart.png": "偷偷放松",
  "special_peek.png": "探头观察",
  "special_sunbathe.png": "晒太阳中"
};

const pet = document.querySelector("#pet");
const petImg = document.querySelector("#pet-img");
const bubble = document.querySelector("#bubble");
const bubbleImg = document.querySelector("#bubble-img");
const bubbleTitle = document.querySelector("#bubble-title");
const settingsPanel = document.querySelector("#settings");
const effects = document.querySelector("#effects");
const petShell = document.querySelector("#pet-shell");
const quoteStatus = document.querySelector("#quote-status");
const quoteSymbolLabel = document.querySelector("#quote-symbol-label");
const quotePrice = document.querySelector("#quote-price");
const quoteTime = document.querySelector("#quote-time");

const controls = {
  scale: document.querySelector("#scale"),
  opacity: document.querySelector("#opacity"),
  moveSpeed: document.querySelector("#move-speed"),
  actionSpeed: document.querySelector("#action-speed"),
  eventChance: document.querySelector("#event-chance"),
  quoteEnabled: document.querySelector("#quote-enabled"),
  quotePreset: document.querySelector("#quote-preset"),
  quoteSymbol: document.querySelector("#quote-symbol"),
  quoteRefresh: document.querySelector("#quote-refresh"),
  clickThrough: document.querySelector("#click-through")
};

const state = {
  settings: {
    scale: 0.8,
    opacity: 0.96,
    moveSpeed: 1.25,
    actionSpeed: 1,
    eventChance: 0.55,
    quoteEnabled: true,
    quoteSymbol: "SPY.US",
    quoteRefresh: 60,
    clickThrough: false
  },
  position: { x: 0, y: 0 },
  velocity: { x: -1.4, y: 0.9 },
  workArea: null,
  window: null,
  currentAsset: "idle_stand_daze.png",
  lastInteraction: Date.now(),
  clickStreak: 0,
  dragging: false,
  dragFinishing: false,
  dragPointerId: null,
  dragFrame: null,
  lastMeme: null,
  bubbleSize: {
    width: BUBBLE_MIN_WIDTH,
    height: BUBBLE_IMAGE_SIZE + BUBBLE_PADDING_Y
  },
  quoteWidth: QUOTE_MIN_WIDTH,
  dockSide: "left",
  nextIdleAt: 0,
  pausedUntil: 0,
  sleeping: false
};

const quoteState = {
  timer: null,
  refreshing: false,
  lastSymbol: ""
};

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomDelay([min, max]) {
  return min + Math.random() * (max - min);
}

function assetPath(file) {
  return `${ASSET_BASE}${file}`;
}

function normalizeQuoteSymbol(symbol) {
  const clean = String(symbol || "").trim().toUpperCase();
  if (!clean) return "SPY.US";
  if (CRYPTO_SYMBOL_ALIASES.has(clean)) return CRYPTO_SYMBOL_ALIASES.get(clean);
  return clean.includes(".") ? clean : `${clean}.US`;
}

function isQuoteVisible() {
  return state.settings.quoteEnabled && !isSettingsOpen() && !state.dragging;
}

function formatQuoteTime(quote) {
  if (!quote?.date || !quote?.time) return "Stooq";
  return `${quote.date} ${quote.time}`;
}

function updateQuoteWidth() {
  const symbolWidth = measureTextWidthWithFont(
    quoteSymbolLabel.textContent,
    '700 10px "Microsoft YaHei UI", "Segoe UI", sans-serif'
  );
  const priceWidth = measureTextWidthWithFont(
    quotePrice.textContent,
    '11.5px "Microsoft YaHei UI", "Segoe UI", sans-serif'
  );
  const timeWidth = measureTextWidthWithFont(
    quoteTime.textContent,
    '9px "Microsoft YaHei UI", "Segoe UI", sans-serif'
  );
  state.quoteWidth = Math.ceil(
    Math.max(
      QUOTE_MIN_WIDTH,
      Math.min(
        QUOTE_MAX_WIDTH,
        Math.max(symbolWidth + priceWidth + 10, timeWidth + 10)
      )
    )
  );
  document.documentElement.style.setProperty(
    "--quote-width",
    `${state.quoteWidth}px`
  );
}

function setQuoteStatus(status, payload = {}) {
  const symbol = normalizeQuoteSymbol(payload.symbol || state.settings.quoteSymbol);
  quoteSymbolLabel.textContent = symbol;
  quoteStatus.classList.toggle("hidden", !isQuoteVisible());
  quoteStatus.classList.toggle("quote-error", status === "error");
  quoteStatus.classList.toggle("quote-loading", status === "loading");

  if (!state.settings.quoteEnabled) {
    quotePrice.textContent = "--";
    quoteTime.textContent = "已关闭";
    quoteStatus.title = "";
    updateQuoteWidth();
    return;
  }

  if (status === "ready" && Number.isFinite(payload.price)) {
    quotePrice.textContent = `$${payload.price.toFixed(2)}`;
    quoteTime.textContent = formatQuoteTime(payload);
    quoteStatus.title = `${symbol} from ${payload.source || "Stooq"}: ${formatQuoteTime(payload)}`;
  } else if (status === "error") {
    quotePrice.textContent = "--";
    quoteTime.textContent = payload.message || "行情异常";
    quoteStatus.title = quoteTime.textContent;
  } else {
    quotePrice.textContent = "--";
    quoteTime.textContent = "连接中";
    quoteStatus.title = `${symbol} 行情刷新中`;
  }
  updateQuoteWidth();
}

async function refreshQuote() {
  if (!state.settings.quoteEnabled || quoteState.refreshing) return;
  quoteState.refreshing = true;
  const symbol = normalizeQuoteSymbol(state.settings.quoteSymbol);
  if (quoteState.lastSymbol !== symbol) {
    quoteState.lastSymbol = symbol;
    setQuoteStatus("loading", { symbol });
    await updateWindowFrame();
  }

  try {
    const quote = await window.grassCow.getQuote(symbol);
    setQuoteStatus("ready", quote);
    await updateWindowFrame();
  } catch (error) {
    setQuoteStatus("error", {
      symbol,
      message: error?.message || "行情异常"
    });
    await updateWindowFrame();
  } finally {
    quoteState.refreshing = false;
  }
}

function scheduleQuoteRefresh(immediate = false) {
  window.clearInterval(quoteState.timer);
  quoteState.timer = null;
  setQuoteStatus(state.settings.quoteEnabled ? "loading" : "ready");

  if (!state.settings.quoteEnabled) {
    updateWindowFrame();
    return;
  }

  if (immediate) refreshQuote();
  const interval = Math.max(10, Number(state.settings.quoteRefresh) || 60) * 1000;
  quoteState.timer = window.setInterval(refreshQuote, interval);
}

function getMotionClass(file) {
  if (
    file.includes("sleep") ||
    file.includes("lazy") ||
    file.includes("sunbathe") ||
    file.includes("no_energy")
  ) {
    return "motion-breathe";
  }
  if (
    file.includes("jump") ||
    file.includes("star") ||
    file.includes("victory")
  ) {
    return "motion-bounce";
  }
  if (file.includes("walk") || file.includes("run") || file.includes("sway")) {
    return "motion-bob";
  }
  if (
    file.includes("angry") ||
    file.includes("sweat") ||
    file.includes("dizzy")
  ) {
    return "motion-shake";
  }
  if (
    file.includes("tail") ||
    file.includes("ear") ||
    file.includes("wink") ||
    file.includes("v_sign")
  ) {
    return "motion-wiggle";
  }
  if (
    file.includes("shy") ||
    file.includes("nuzzle") ||
    file.includes("heart")
  ) {
    return "motion-soft";
  }
  return "motion-idle";
}

function setPet(file, className = "") {
  state.currentAsset = file;
  petImg.src = assetPath(file);
  const directedMotion = /\b(dragging|jump|walking|sleeping)\b/.test(className);
  pet.className = [className, directedMotion ? "" : getMotionClass(file)]
    .filter(Boolean)
    .join(" ");
}

function measureTextWidth(text) {
  return measureTextWidthWithFont(
    text,
    '12px "Microsoft YaHei UI", "Segoe UI", sans-serif'
  );
}

function measureTextWidthWithFont(text, font) {
  const canvas =
    measureTextWidth.canvas ||
    (measureTextWidth.canvas = document.createElement("canvas"));
  const context = canvas.getContext("2d");
  context.font = font;
  return context.measureText(text).width;
}

function getWrappedLineCount(text, maxWidth) {
  let lines = 1;
  let lineWidth = 0;

  for (const char of text) {
    const charWidth = Math.max(1, measureTextWidth(char));
    if (lineWidth > 0 && lineWidth + charWidth > maxWidth) {
      lines += 1;
      lineWidth = charWidth;
    } else {
      lineWidth += charWidth;
    }
  }

  return lines;
}

function updateBubbleSize(title) {
  const naturalTextWidth = Math.ceil(measureTextWidth(title));
  const maxTextWidth =
    BUBBLE_MAX_WIDTH - BUBBLE_PADDING_X - BUBBLE_IMAGE_SIZE - BUBBLE_GAP_X;
  const minTextWidth =
    BUBBLE_MIN_WIDTH - BUBBLE_PADDING_X - BUBBLE_IMAGE_SIZE - BUBBLE_GAP_X;
  const textWidth = Math.max(
    minTextWidth,
    Math.min(maxTextWidth, naturalTextWidth)
  );
  const lines = getWrappedLineCount(title, textWidth);
  const textHeight = Math.ceil(lines * BUBBLE_LINE_HEIGHT);

  state.bubbleSize = {
    width: Math.max(
      BUBBLE_MIN_WIDTH,
      Math.min(
        BUBBLE_MAX_WIDTH,
        textWidth + BUBBLE_PADDING_X + BUBBLE_IMAGE_SIZE + BUBBLE_GAP_X
      )
    ),
    height: Math.max(BUBBLE_IMAGE_SIZE, textHeight) + BUBBLE_PADDING_Y
  };

  document.documentElement.style.setProperty(
    "--bubble-width",
    `${state.bubbleSize.width}px`
  );
}

function showBubble(file, title = labels[file] || "草地牛表情包") {
  state.lastMeme = file;
  bubbleImg.src = assetPath(file);
  bubbleTitle.textContent = title;
  updateBubbleSize(title);
  bubble.classList.remove("hidden");
  updateWindowFrame();
  window.clearTimeout(showBubble.timer);
  showBubble.timer = window.setTimeout(() => {
    bubble.classList.add("hidden");
    updateWindowFrame();
  }, 3600 / state.settings.actionSpeed);
}

function hideBubble() {
  bubble.classList.add("hidden");
  window.clearTimeout(showBubble.timer);
  return updateWindowFrame();
}

function markInteraction() {
  state.lastInteraction = Date.now();
  state.sleeping = false;
  state.nextIdleAt = Date.now() + randomDelay(ACTIVE_IDLE_DELAY);
}

function getPetSize() {
  return Math.round(PET_BASE_SIZE * state.settings.scale);
}

function getWindowSize() {
  const petSize = getPetSize();
  const quoteExtra = state.settings.quoteEnabled ? QUOTE_HEIGHT + QUOTE_GAP : 0;
  const quoteWidth = state.settings.quoteEnabled ? state.quoteWidth : 0;
  const compactWidth = Math.max(petSize, quoteWidth) + WINDOW_MARGIN * 2;
  const compactHeight = petSize + quoteExtra + WINDOW_MARGIN * 2;

  if (!settingsPanel.classList.contains("hidden")) {
    const settingsRect = settingsPanel.getBoundingClientRect();
    const settingsWidth = Math.ceil(
      Math.max(settingsRect.width, settingsPanel.scrollWidth, SETTINGS_MIN_WIDTH)
    );
    const settingsHeight = Math.ceil(
      Math.max(settingsRect.height, settingsPanel.scrollHeight)
    );

    return {
      width: settingsWidth + WINDOW_MARGIN * 2,
      height: settingsHeight + WINDOW_MARGIN * 2
    };
  }

  if (!bubble.classList.contains("hidden")) {
    return {
      width: Math.max(compactWidth, state.bubbleSize.width + WINDOW_MARGIN * 2),
      height: Math.max(
        compactHeight,
        petSize + quoteExtra + state.bubbleSize.height + BUBBLE_GAP + WINDOW_MARGIN * 2
      )
    };
  }

  return { width: compactWidth, height: compactHeight };
}

function isSettingsOpen() {
  return !settingsPanel.classList.contains("hidden");
}

function clampPosition(position = state.position) {
  if (!state.workArea || !state.window) return position;
  const maxX = state.workArea.x + state.workArea.width - state.window.width;
  const maxY = state.workArea.y + state.workArea.height - state.window.height;

  return {
    x: Math.max(state.workArea.x, Math.min(maxX, position.x)),
    y: Math.max(state.workArea.y, Math.min(maxY, position.y))
  };
}

async function refreshBounds() {
  const info = await window.grassCow.getBounds();
  state.window = info.window;
  state.workArea = info.workArea;
  state.position = { x: info.window.x, y: info.window.y };
}

function handlePointerMove(event) {
  if (!state.dragging || !state.window) return;
  state.position = {
    x: event.screenX - state.window.width / 2,
    y: event.screenY - state.window.height / 2
  };
  state.window = { ...state.window, ...state.position };
}

function startDragLoop() {
  document.addEventListener("pointermove", handlePointerMove, {
    passive: true
  });
  let prevPos = null;
  state.dragFrame = requestAnimationFrame(async function tick() {
    if (!state.dragging) { state.dragFrame = null; return; }
    const pos = state.position;
    if (pos && (pos.x !== prevPos?.x || pos.y !== prevPos?.y)) {
      prevPos = pos;
      await window.grassCow.setPosition(pos);
    }
    state.dragFrame = requestAnimationFrame(tick);
  });
}

function stopDragLoop() {
  document.removeEventListener("pointermove", handlePointerMove);
  if (state.dragFrame) {
    cancelAnimationFrame(state.dragFrame);
    state.dragFrame = null;
  }
}

async function finishDrag(event) {
  if (!state.dragging || state.dragFinishing) return;

  state.dragging = false;
  state.dragFinishing = true;
  stopDragLoop();

  try {
    if (
      state.dragPointerId !== null &&
      pet.hasPointerCapture?.(state.dragPointerId)
    ) {
      pet.releasePointerCapture(state.dragPointerId);
    } else if (
      event?.pointerId !== undefined &&
      pet.hasPointerCapture?.(event.pointerId)
    ) {
      pet.releasePointerCapture(event.pointerId);
    }
  } catch {
    // The capture can disappear while the window is moving; drag cleanup should still finish.
  }

  state.dragPointerId = null;
  triggerTemporary("emotion_shy_blush.png", 1000);
  await window.grassCow.setPosition(state.position);
  const fixedBounds = await window.grassCow.fixPositionAfterDrag();
  if (fixedBounds) {
    state.window = fixedBounds;
    state.workArea = (await window.grassCow.getBounds()).workArea;
    state.position = { x: fixedBounds.x, y: fixedBounds.y };
  }
  await updateWindowFrame();
  state.dragFinishing = false;
}

async function updateWindowFrame() {
  await refreshBounds();
  if (state.dragging) return;

  const previousBounds = state.window;
  const petSize = getPetSize();
  const quoteOffset = state.settings.quoteEnabled ? QUOTE_HEIGHT + QUOTE_GAP : 0;
  const previousPetLeft =
    state.dockSide === "right"
      ? previousBounds.x + previousBounds.width - WINDOW_MARGIN - petSize
      : previousBounds.x + WINDOW_MARGIN;
  const previousPetBottom =
    previousBounds.y + previousBounds.height - WINDOW_MARGIN - quoteOffset;
  const previousBottom = previousBounds.y + previousBounds.height;
  const petCenterX = previousPetLeft + petSize / 2;
  const workCenterX = state.workArea.x + state.workArea.width / 2;

  if (!isSettingsOpen() && bubble.classList.contains("hidden")) {
    state.dockSide = petCenterX > workCenterX ? "right" : "left";
  }
  petShell.classList.toggle("dock-right", state.dockSide === "right");

  document.documentElement.style.setProperty("--pet-size", `${petSize}px`);
  document.documentElement.style.setProperty(
    "--pet-margin",
    `${WINDOW_MARGIN}px`
  );
  document.documentElement.style.setProperty(
    "--quote-offset",
    state.settings.quoteEnabled ? `${QUOTE_HEIGHT + QUOTE_GAP}px` : "0px"
  );
  quoteStatus.classList.toggle("hidden", !isQuoteVisible());
  if (state.dragging) return;
  await window.grassCow.setSize(getWindowSize());
  await refreshBounds();
  if (state.dragging) return;

  if (isSettingsOpen()) {
    state.position = clampPosition({
      x: previousBounds.x,
      y: previousBottom - state.window.height
    });
  } else {
    state.position = clampPosition({
      x:
        state.dockSide === "right"
          ? previousPetLeft + petSize + WINDOW_MARGIN - state.window.width
          : previousPetLeft - WINDOW_MARGIN,
      y: previousPetBottom + WINDOW_MARGIN + quoteOffset - state.window.height
    });
  }
  await window.grassCow.setPosition(state.position);
  await refreshBounds();
}

async function applySettings(partial = {}) {
  const previousQuote = {
    enabled: state.settings.quoteEnabled,
    symbol: state.settings.quoteSymbol,
    refresh: state.settings.quoteRefresh
  };
  state.settings = { ...state.settings, ...partial };
  await updateWindowFrame();
  await window.grassCow.setOpacity(state.settings.opacity);
  await window.grassCow.setClickThrough(
    isSettingsOpen() ? false : state.settings.clickThrough
  );
  await window.grassCow.saveSettings(state.settings);

  if (
    previousQuote.enabled !== state.settings.quoteEnabled ||
    previousQuote.symbol !== state.settings.quoteSymbol ||
    previousQuote.refresh !== state.settings.quoteRefresh
  ) {
    scheduleQuoteRefresh(true);
  }
}

function syncControls() {
  controls.scale.value = state.settings.scale;
  controls.opacity.value = state.settings.opacity;
  controls.moveSpeed.value = state.settings.moveSpeed;
  controls.actionSpeed.value = state.settings.actionSpeed;
  controls.eventChance.value = state.settings.eventChance;
  controls.quoteEnabled.checked = state.settings.quoteEnabled;
  controls.quoteSymbol.value = normalizeQuoteSymbol(state.settings.quoteSymbol);
  controls.quotePreset.value = QUOTE_PRESETS.has(controls.quoteSymbol.value)
    ? controls.quoteSymbol.value
    : "custom";
  controls.quoteRefresh.value = state.settings.quoteRefresh;
  controls.clickThrough.checked = state.settings.clickThrough;
}

function triggerTemporary(file, ms = 1300, cssClass = "") {
  setPet(file, cssClass);
  state.pausedUntil = Date.now() + ms / state.settings.actionSpeed;
}

function makeSparkles(count = 10) {
  effects.textContent = "";
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement("i");
    spark.className = "spark";
    spark.style.left = `${120 + Math.random() * 120}px`;
    spark.style.top = `${90 + Math.random() * 130}px`;
    spark.style.setProperty("--dx", `${-70 + Math.random() * 140}px`);
    spark.style.setProperty("--dy", `${-90 + Math.random() * 70}px`);
    effects.appendChild(spark);
  }
  window.setTimeout(() => (effects.textContent = ""), 850);
}

async function tick() {
  const now = Date.now();
  if (!state.workArea || !state.window) {
    await refreshBounds();
  }

  if (!state.nextIdleAt) {
    state.nextIdleAt = now + randomDelay(ACTIVE_IDLE_DELAY);
  }

  if (
    !isSettingsOpen() &&
    !state.dragging &&
    now > state.pausedUntil &&
    now >= state.nextIdleAt
  ) {
    const idleFor = now - state.lastInteraction;
    if (idleFor > 45000 && !state.sleeping) {
      state.sleeping = true;
      setPet(pick(assets.sleep), "sleeping");
      showBubble("meme_no_energy.png", "没人理我，睡会儿");
    } else if (idleFor > 90000 && Math.random() < 0.25) {
      triggerTemporary(pick(assets.ignored), 2200, "sleeping");
      showBubble("emotion_wronged_pout.png", "你是不是忘了我");
    } else if (!state.sleeping) {
      if (Math.random() < Math.min(0.7, 0.35 * state.settings.moveSpeed)) {
        setPet(pick([...assets.idle, ...assets.move]), "walking");
      }
    }
    state.nextIdleAt =
      now + randomDelay(idleFor > 30000 ? QUIET_IDLE_DELAY : ACTIVE_IDLE_DELAY);
  }
  requestAnimationFrame(tick);
}

function scheduleEggs() {
  const delay = randomDelay(EGG_DELAY);
  window.setTimeout(() => {
    if (
      !isSettingsOpen() &&
      !state.dragging &&
      Date.now() > state.pausedUntil &&
      Math.random() < state.settings.eventChance
    ) {
      const file = pick(assets.eggs);
      triggerTemporary(
        file,
        2600,
        file.includes("sunbathe") || file.includes("yawn") ? "sleeping" : ""
      );
      showBubble(file, labels[file] || "草地牛小彩蛋");
    }
    scheduleEggs();
  }, delay);
}

pet.addEventListener("mouseenter", () => {
  markInteraction();
  const file = pick(assets.hover);
  triggerTemporary(file, 1100);
  showBubble("emotion_shy_blush.png", "别一直看嘛");
});

pet.addEventListener("click", (event) => {
  event.stopPropagation();
  markInteraction();
  state.clickStreak += 1;
  window.clearTimeout(pet.clickTimer);
  pet.clickTimer = window.setTimeout(() => (state.clickStreak = 0), 1800);

  if (state.clickStreak >= 5) {
    triggerTemporary(pick(assets.angry), 1900);
    showBubble("emotion_angry_puff.png", "哞！点疼啦");
    state.clickStreak = 0;
    return;
  }

  const file = pick(assets.click);
  triggerTemporary(file, 1400);
  showBubble(file);
});

pet.addEventListener("dblclick", (event) => {
  event.stopPropagation();
  markInteraction();
  triggerTemporary(pick(assets.doubleClick), 1600, "jump");
  showBubble("meme_star_excited.png", "开心转圈圈");
  makeSparkles(14);
});

pet.addEventListener("pointerdown", async (event) => {
  if (event.button !== 0) return;
  markInteraction();
  bubble.classList.add("hidden");
  window.clearTimeout(showBubble.timer);
  pet.className = "dragging";
  await refreshBounds();
  state.dragging = true;
  state.dragFinishing = false;
  state.dragPointerId = event.pointerId;
  pet.setPointerCapture(event.pointerId);
  state.position = {
    x: event.screenX - state.window.width / 2,
    y: event.screenY - state.window.height / 2
  };
  state.window = { ...state.window, ...state.position };
  await window.grassCow.setPosition(state.position);
  startDragLoop();
  triggerTemporary(pick(assets.drag), 999999, "dragging");
});

pet.addEventListener("pointerup", (event) => finishDrag(event));
pet.addEventListener("pointercancel", (event) => finishDrag(event));
document.addEventListener("pointerup", (event) => finishDrag(event));
document.addEventListener("mouseup", (event) => finishDrag(event));
window.addEventListener("blur", () => finishDrag());

document.addEventListener("mousemove", () => {
  if (state.sleeping) {
    markInteraction();
    triggerTemporary("idle_head_tilt_blink.png", 1000);
    showBubble("fun_wink.png", "醒啦");
  }
});

document.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  window.grassCow.contextMenu();
});

async function openSettings() {
  bubble.classList.add("hidden");
  window.clearTimeout(showBubble.timer);
  settingsPanel.classList.remove("hidden");
  petShell.classList.add("settings-open");
  effects.textContent = "";
  state.dragging = false;
  state.dragFinishing = false;
  state.dragPointerId = null;
  stopDragLoop();
  state.pausedUntil = Date.now() + 3600000;
  await window.grassCow.setClickThrough(false);
  await updateWindowFrame();
}

async function closeSettings() {
  settingsPanel.classList.add("hidden");
  petShell.classList.remove("settings-open");
  state.pausedUntil = 0;
  markInteraction();
  await updateWindowFrame();
  await window.grassCow.setClickThrough(state.settings.clickThrough);
}

document
  .querySelector("#close-settings")
  .addEventListener("click", closeSettings);
window.grassCow.onOpenSettings(() => {
  if (!isSettingsOpen()) openSettings();
});

function readControlValue(control) {
  if (control.type === "checkbox") return control.checked;
  if (control.type === "range") return Number(control.value);
  return control.value;
}

for (const [key, control] of Object.entries(controls)) {
  const eventName = key === "quoteSymbol" ? "change" : "input";
  control.addEventListener(eventName, async () => {
    if (key === "quotePreset") {
      if (control.value !== "custom") {
        controls.quoteSymbol.value = control.value;
        await applySettings({ quoteSymbol: control.value });
      }
      return;
    }

    const value =
      key === "quoteSymbol"
        ? normalizeQuoteSymbol(readControlValue(control))
        : readControlValue(control);
    await applySettings({ [key]: value });

    if (key === "quoteSymbol") {
      controls.quoteSymbol.value = value;
      controls.quotePreset.value = QUOTE_PRESETS.has(value) ? value : "custom";
    }
  });
}

async function boot() {
  const loaded = await window.grassCow.loadSettings();
  state.settings = { ...state.settings, ...loaded };
  syncControls();
  setPet("idle_stand_daze.png");
  await applySettings();
  scheduleQuoteRefresh(true);
  scheduleEggs();
  tick();
}

boot();

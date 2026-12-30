/* ==========================================================================
   kyan 工作台 · 交互逻辑
   无框架、无构建步骤；数据来自 window.WORKBENCH_DATA（data.js）
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.WORKBENCH_DATA;

  function showDataError() {
    var grid = document.getElementById('memoGrid');
    if (grid) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>数据加载失败</h3><p>请检查 data.js 是否存在且格式正确。</p></div>';
    }
  }

  if (!DATA || !Array.isArray(DATA.memos)) {
    showDataError();
    return;
  }

  /* ------------------------------ 常量与工具 ------------------------------ */

  var STORAGE_KEYS = {
    stars: 'kyan-desk.v1.stars',
    recent: 'kyan-desk.v1.recent',
    today: 'kyan-desk.v1.today'
  };

  var WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  var $ = function (selector, ctx) { return (ctx || document).querySelector(selector); };
  var $$ = function (selector, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(selector)); };

  function icon(name, extra) {
    return '<svg class="icon ' + (extra || '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(String(value));
    return String(value).replace(/["\\]/g, '\\$&');
  }

  function safeUrl(url) {
    var value = String(url || '');
    return /^https?:\/\//i.test(value) ? value : '#';
  }

  function truncate(value, max) {
    var text = String(value == null ? '' : value);
    return text.length > max ? text.slice(0, max - 1) + '…' : text;
  }

  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function formatDateDot(value) {
    return String(value || '').replace(/-/g, '.');
  }

  function formatShortDate(value) {
    var parts = String(value || '').split('-');
    if (parts.length !== 3) return value || '';
    return Number(parts[0]) === new Date().getFullYear() ? parts[1] + '.' + parts[2] : parts.join('.');
  }

  function timeAgo(timestamp) {
    var now = Date.now();
    var diff = Math.max(0, now - Number(timestamp || 0));
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    var d = new Date(Number(timestamp));
    var today = new Date();
    if (d.toDateString() === today.toDateString()) return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return '昨天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* 无痕模式或存储已满时忽略，仅保留当前会话状态 */
    }
  }

  /* ------------------------------ 数据初始化 ------------------------------ */

  var categories = Array.isArray(DATA.categories) ? DATA.categories : [];
  var categoryMap = Object.create(null);
  categories.forEach(function (cat) { categoryMap[cat.id] = cat; });

  var memos = DATA.memos.map(function (memo) {
    return Object.assign({}, memo, {
      starred: memo.starred === true,
      tags: Array.isArray(memo.tags) ? memo.tags : [],
      fields: Array.isArray(memo.fields) ? memo.fields : [],
      details: Array.isArray(memo.details) ? memo.details : []
    });
  });

  // 品牌更名兼容：如果新键还没有数据，自动沿用旧版键里的收藏 / 最近复制 / 今日计数
  Object.keys(STORAGE_KEYS).forEach(function (name) {
    var legacyKey = STORAGE_KEYS[name].replace('kyan-desk.', 'claude-desk.');
    try {
      if (window.localStorage.getItem(STORAGE_KEYS[name]) === null) {
        var legacyValue = window.localStorage.getItem(legacyKey);
        if (legacyValue !== null) window.localStorage.setItem(STORAGE_KEYS[name], legacyValue);
      }
    } catch (error) { /* 忽略存储不可用的情况 */ }
  });

  var starOverrides = readJSON(STORAGE_KEYS.stars, {});
  if (!starOverrides || typeof starOverrides !== 'object' || Array.isArray(starOverrides)) starOverrides = {};
  memos.forEach(function (memo) {
    if (typeof starOverrides[memo.id] === 'boolean') memo.starred = starOverrides[memo.id];
  });

  function buildHaystack(memo) {
    var cat = categoryMap[memo.category];
    var parts = [memo.title, memo.summary, cat ? cat.name : '', memo.message, memo.note || ''];
    memo.tags.forEach(function (tag) { parts.push(tag); });
    memo.fields.forEach(function (field) { parts.push(field.label, field.value); });
    memo.details.forEach(function (detail) {
      parts.push(detail.heading || '', detail.body || '', detail.note || '', detail.caption || '', detail.description || '', detail.url || '');
      (detail.items || []).forEach(function (item) { parts.push(item); });
    });
    memo._hay = parts.join('\n').toLowerCase();
  }
  memos.forEach(buildHaystack);

  function loadRecent() {
    var raw = readJSON(STORAGE_KEYS.recent, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (item) {
      return item && typeof item.id === 'string' && memos.some(function (m) { return m.id === item.id; });
    }).map(function (item) {
      return { id: item.id, at: Number(item.at) || Date.now(), kind: typeof item.kind === 'string' ? item.kind : '发货话术' };
    }).slice(0, 6);
  }

  function loadToday() {
    var raw = readJSON(STORAGE_KEYS.today, null);
    var today = getTodayKey();
    if (!raw || raw.date !== today) return { date: today, count: 0 };
    return { date: today, count: Math.max(0, Number(raw.count) || 0) };
  }

  var state = {
    filter: 'all',
    query: '',
    currentId: null,
    lastFocus: null,
    recent: loadRecent(),
    today: loadToday(),
    closingTimer: null,
    staggerTimer: null,
    toastTimer: null
  };

  /* ------------------------------ DOM 引用 ------------------------------ */

  var els = {
    sideNavMain: $('#sideNavMain'),
    sideNavCats: $('#sideNavCats'),
    recentList: $('#recentList'),
    todayLabel: $('#todayLabel'),
    greeting: $('#greeting'),
    heroSub: $('#heroSub'),
    statTotal: $('#statTotal'),
    statStarred: $('#statStarred'),
    statCopies: $('#statCopies'),
    sideToday: $('#sideToday'),
    searchBox: $('#searchBox'),
    searchInput: $('#searchInput'),
    searchClear: $('#searchClear'),
    resultWord: $('#resultWord'),
    resultCount: $('#resultCount'),
    mobileStarBtn: $('#mobileStarBtn'),
    mobileStarCount: $('#mobileStarCount'),
    mobileChips: $('#mobileChips'),
    mobileRecent: $('#mobileRecent'),
    mobileRecentList: $('#mobileRecentList'),
    sectionTitle: $('#sectionTitle'),
    sectionCount: $('#sectionCount'),
    sectionSub: $('#sectionSub'),
    memoGrid: $('#memoGrid'),
    emptyState: $('#emptyState'),
    emptyTitle: $('#emptyTitle'),
    emptyText: $('#emptyText'),
    emptyBtnLabel: $('#emptyBtnLabel'),
    drawerLayer: $('#drawerLayer'),
    drawer: $('#drawer'),
    toast: $('#toast'),
    toastText: $('#toastText'),
    toastIcon: $('#toastIcon'),
    year: $('#year')
  };

  /* ------------------------------ 页面头部信息 ------------------------------ */

  function renderToday() {
    var d = new Date();
    var hour = d.getHours();
    var greeting = hour < 5 ? '夜深了' : hour < 11 ? '早上好' : hour < 13 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
    els.greeting.textContent = greeting;
    els.todayLabel.textContent = (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · ' + WEEKDAYS[d.getDay()];
    els.year.textContent = String(d.getFullYear());
  }

  /* ------------------------------ 导航与筛选 ------------------------------ */

  function buildNav() {
    els.sideNavMain.innerHTML =
      '<button type="button" class="nav-item" data-filter="all" aria-pressed="false">' +
        '<span class="nav-icon">' + icon('grid') + '</span>' +
        '<span>全部备忘</span>' +
        '<span class="nav-count" data-count-key="all">0</span>' +
      '</button>' +
      '<button type="button" class="nav-item" data-filter="starred" aria-pressed="false">' +
        '<span class="nav-icon">' + icon('star') + '</span>' +
        '<span>常用备忘</span>' +
        '<span class="nav-count" data-count-key="starred">0</span>' +
      '</button>';

    els.sideNavCats.innerHTML = categories.map(function (cat) {
      return '<button type="button" class="nav-item nav-item--cat" data-filter="cat:' + esc(cat.id) + '" aria-pressed="false" style="--c:' + esc(cat.color) + '">' +
        '<span class="nav-icon">' + icon(cat.icon) + '</span>' +
        '<span>' + esc(cat.name) + '</span>' +
        '<span class="nav-count" data-count-key="cat:' + esc(cat.id) + '">0</span>' +
      '</button>';
    }).join('');

    els.mobileChips.innerHTML =
      '<button type="button" class="chip-filter" data-filter="all" aria-pressed="false"><span>全部</span><span class="count" data-count-key="all">0</span></button>' +
      categories.map(function (cat) {
        return '<button type="button" class="chip-filter" data-filter="cat:' + esc(cat.id) + '" aria-pressed="false"><span>' + esc(cat.name) + '</span><span class="count" data-count-key="cat:' + esc(cat.id) + '">0</span></button>';
      }).join('');
  }

  function getCounts() {
    var counts = { all: memos.length, starred: 0 };
    categories.forEach(function (cat) { counts['cat:' + cat.id] = 0; });
    memos.forEach(function (memo) {
      if (memo.starred) counts.starred += 1;
      if (typeof counts['cat:' + memo.category] === 'number') counts['cat:' + memo.category] += 1;
    });
    return counts;
  }

  function updateCounts() {
    var counts = getCounts();
    $$('[data-count-key]').forEach(function (el) {
      var key = el.getAttribute('data-count-key');
      el.textContent = String(counts[key] || 0);
    });
    els.statTotal.textContent = String(counts.all);
    els.statStarred.textContent = String(counts.starred);
    els.mobileStarCount.textContent = String(counts.starred);
    els.statCopies.textContent = String(state.today.count);
    els.sideToday.textContent = String(state.today.count);
    els.heroSub.textContent = counts.all + ' 条发货备忘已就位。复制话术、核对链接、查看详情，都在这一页。';
  }

  function updateFilterStates() {
    $$('[data-filter]').forEach(function (el) {
      var active = el.getAttribute('data-filter') === state.filter;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setFilter(filter) {
    if (state.filter === filter) return;
    state.filter = filter;
    updateFilterStates();
    renderGrid(true);
    var activeChip = els.mobileChips.querySelector('[data-filter="' + cssEscape(filter) + '"]');
    if (activeChip && window.matchMedia('(max-width: 1080px)').matches && activeChip.scrollIntoView) {
      try {
        activeChip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch (error) { /* 忽略旧浏览器不支持 options 的情况 */ }
    }
  }

  /* ------------------------------ 搜索与高亮 ------------------------------ */

  function getTokens() {
    return state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  function highlight(text, tokens) {
    var raw = String(text == null ? '' : text);
    if (!tokens || !tokens.length) return esc(raw);
    var pattern = tokens.map(escapeRegExp).sort(function (a, b) { return b.length - a.length; }).join('|');
    if (!pattern) return esc(raw);
    var regex;
    try {
      regex = new RegExp(pattern, 'gi');
    } catch (error) {
      return esc(raw);
    }
    var out = '';
    var last = 0;
    var match;
    while ((match = regex.exec(raw)) !== null) {
      if (match[0] === '') {
        regex.lastIndex += 1;
        continue;
      }
      out += esc(raw.slice(last, match.index)) + '<mark>' + esc(match[0]) + '</mark>';
      last = match.index + match[0].length;
    }
    out += esc(raw.slice(last));
    return out;
  }

  function clearSearch(options) {
    var keepFocus = !options || options.keepFocus !== false;
    state.query = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    renderGrid(false);
    if (keepFocus) els.searchInput.focus({ preventScroll: true });
  }

  function resetAll() {
    state.filter = 'all';
    state.query = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    updateFilterStates();
    renderGrid(true);
  }

  /* ------------------------------ 列表渲染 ------------------------------ */

  function getFilteredMemos() {
    var tokens = getTokens();
    var list = memos.filter(function (memo) {
      if (state.filter === 'starred') return memo.starred;
      if (state.filter.indexOf('cat:') === 0) return memo.category === state.filter.slice(4);
      return true;
    });
    if (tokens.length) {
      list = list.filter(function (memo) {
        return tokens.every(function (token) { return (memo._hay || '').indexOf(token) !== -1; });
      });
    }
    return list.sort(function (a, b) {
      if (a.starred !== b.starred) return a.starred ? -1 : 1;
      var dateCmp = String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(a.title).localeCompare(String(b.title), 'zh-Hans-CN');
    });
  }

  function getSectionCopy(count) {
    var query = state.query.trim();
    var filterName = state.filter === 'all'
      ? '全部备忘'
      : state.filter === 'starred'
        ? '常用备忘'
        : (categoryMap[state.filter.slice(4)] || {}).name || '全部备忘';

    if (query) {
      return {
        title: '搜索结果',
        sub: '在「' + filterName + '」中搜索「' + query + '」，找到 ' + count + ' 条结果。'
      };
    }
    if (state.filter === 'all') {
      return { title: '全部备忘', sub: '常用话术置顶显示。点击卡片查看完整说明，或直接复制发货话术。' };
    }
    if (state.filter === 'starred') {
      return { title: '常用备忘', sub: '你标记为常用的高频话术，放在手边随时复制。' };
    }
    var cat = categoryMap[state.filter.slice(4)];
    return {
      title: cat ? cat.name : '全部备忘',
      sub: (cat ? cat.desc : '') + '。共 ' + count + ' 条，点击卡片查看完整说明。'
    };
  }

  function getCardChips(memo) {
    var indexed = memo.fields.map(function (field, index) { return { field: field, index: index }; });
    var link = indexed.filter(function (item) { return item.field.type === 'link'; })[0];
    var code = indexed.filter(function (item) { return item.field.type === 'code'; })[0];
    var picks = [];
    if (link) picks.push(link);
    if (code) picks.push(code);
    if (picks.length < 2) {
      indexed.forEach(function (item) {
        if (picks.length >= 2) return;
        if (!picks.some(function (picked) { return picked.index === item.index; })) picks.push(item);
      });
    }
    return picks.slice(0, 2);
  }

  function displayFieldValue(field) {
    if (field.type === 'link') return String(field.value || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
    return String(field.value || '');
  }

  function chipHTML(memo, pick) {
    var field = pick.field;
    var valueClass = field.type === 'text' ? 'chip-value chip-value--text' : 'chip-value';
    return '<button type="button" class="field-chip js-copy" data-action="copy-field" data-id="' + esc(memo.id) + '" data-index="' + pick.index + '" title="复制' + esc(field.label) + '：' + esc(field.value) + '" aria-label="复制' + esc(field.label) + '">' +
      '<span class="chip-label">' + esc(field.label) + '</span>' +
      '<span class="' + valueClass + '">' + esc(displayFieldValue(field)) + '</span>' +
      icon('copy', 'icon-main') + icon('check', 'icon-check') +
    '</button>';
  }

  function cardHTML(memo, index, tokens) {
    var cat = categoryMap[memo.category] || { name: '未分类', icon: 'grid', color: '#B55432', tint: '#F6E5DB', soft: '#FBF3EE' };
    var chips = getCardChips(memo).map(function (pick) { return chipHTML(memo, pick); }).join('');
    var preview = String(memo.message || '').replace(/\s*\n+\s*/g, ' ');
    var meta = ['更新于 ' + esc(formatShortDate(memo.updatedAt))];
    if (memo.tags.length) meta.push(esc(memo.tags.slice(0, 2).join(' / ')));
    var starLabel = memo.starred ? '移出常用' : '加入常用';

    return '<article class="memo-card" data-id="' + esc(memo.id) + '" style="--cat:' + esc(cat.color) + ';--cat-tint:' + esc(cat.tint) + ';--cat-soft:' + esc(cat.soft) + ';--i:' + index + '">' +
      '<div class="card-top">' +
        '<span class="cat-tag"><span class="cat-icon">' + icon(cat.icon) + '</span>' + esc(cat.name) + '</span>' +
        '<button type="button" class="star-btn' + (memo.starred ? ' is-starred' : '') + '" data-action="toggle-star" data-id="' + esc(memo.id) + '" aria-pressed="' + memo.starred + '" aria-label="' + starLabel + '" title="' + starLabel + '">' + icon('star') + '</button>' +
      '</div>' +
      '<h3 class="card-title"><button type="button" class="title-btn" data-action="open-detail" data-id="' + esc(memo.id) + '">' + highlight(memo.title, tokens) + '</button></h3>' +
      '<p class="card-summary">' + highlight(memo.summary, tokens) + '</p>' +
      '<div class="msg-preview">' +
        '<div class="msg-preview-head"><span>发货话术</span><span>' + String(memo.message || '').length + ' 字</span></div>' +
        '<p class="msg-preview-text">' + highlight(preview, tokens) + '</p>' +
      '</div>' +
      '<div class="card-chips">' + chips + '</div>' +
      '<div class="card-footer">' +
        '<div class="card-meta">' + meta.join('<span class="dot">·</span>') + '</div>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="open-detail" data-id="' + esc(memo.id) + '"><span>查看详情</span>' + icon('arrow-right') + '</button>' +
          '<button type="button" class="btn btn-primary btn-sm js-copy" data-action="copy-message" data-id="' + esc(memo.id) + '">' + icon('copy', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制话术</span></button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderEmptyState() {
    var query = state.query.trim();
    if (state.filter === 'starred' && !query) {
      els.emptyTitle.textContent = '还没有常用备忘';
      els.emptyText.textContent = '点击任意卡片右上角的星标，把高频话术收藏到这里。';
      els.emptyBtnLabel.textContent = '查看全部备忘';
    } else {
      els.emptyTitle.textContent = '没有找到相关备忘';
      els.emptyText.textContent = query
        ? '没有找到包含「' + query + '」的内容。换个关键词，或清除当前筛选再试试。'
        : '当前分类还没有内容，清除筛选看看其他备忘。';
      els.emptyBtnLabel.textContent = '清除筛选';
    }
  }

  function renderGrid(animate) {
    var list = getFilteredMemos();
    var tokens = getTokens();

    if (state.staggerTimer) {
      window.clearTimeout(state.staggerTimer);
      state.staggerTimer = null;
    }
    els.memoGrid.classList.remove('stagger');

    if (list.length) {
      els.memoGrid.innerHTML = list.map(function (memo, index) { return cardHTML(memo, index, tokens); }).join('');
      els.memoGrid.hidden = false;
      els.emptyState.hidden = true;
      if (animate) {
        void els.memoGrid.offsetWidth;
        els.memoGrid.classList.add('stagger');
        state.staggerTimer = window.setTimeout(function () {
          els.memoGrid.classList.remove('stagger');
          state.staggerTimer = null;
        }, 1100);
      }
    } else {
      els.memoGrid.innerHTML = '';
      els.memoGrid.hidden = true;
      els.emptyState.hidden = false;
      renderEmptyState();
    }

    var copy = getSectionCopy(list.length);
    els.sectionTitle.textContent = copy.title;
    els.sectionSub.textContent = copy.sub;
    els.sectionCount.textContent = String(list.length);
    els.resultCount.textContent = String(list.length);
    els.resultWord.textContent = tokens.length ? '找到' : '共';
  }

  /* ------------------------------ 最近复制 ------------------------------ */

  function renderRecent() {
    var items = state.recent.map(function (item) {
      var memo = memos.filter(function (m) { return m.id === item.id; })[0];
      return memo ? { id: item.id, at: item.at, kind: item.kind, memo: memo } : null;
    }).filter(Boolean);

    if (!items.length) {
      els.recentList.innerHTML = '<div class="recent-empty">还没有复制记录。<br>复制任意话术后，会出现在这里。</div>';
      els.mobileRecent.hidden = true;
      els.mobileRecentList.innerHTML = '';
      return;
    }

    els.recentList.innerHTML = items.slice(0, 3).map(function (item) {
      var cat = categoryMap[item.memo.category] || {};
      return '<button type="button" class="recent-item" data-action="open-detail" data-id="' + esc(item.memo.id) + '" style="--c:' + esc(cat.color || '#C2603F') + '">' +
        '<span class="recent-dot"></span>' +
        '<span class="recent-body">' +
          '<span class="recent-title">' + esc(item.memo.title) + '</span>' +
          '<span class="recent-meta">' + esc(item.kind) + ' · ' + esc(timeAgo(item.at)) + '</span>' +
        '</span>' +
      '</button>';
    }).join('');

    els.mobileRecent.hidden = false;
    els.mobileRecentList.innerHTML = items.slice(0, 4).map(function (item) {
      var cat = categoryMap[item.memo.category] || {};
      return '<button type="button" class="recent-chip" data-action="open-detail" data-id="' + esc(item.memo.id) + '" style="--c:' + esc(cat.color || '#C2603F') + '" title="' + esc(item.memo.title) + '">' +
        '<span class="recent-dot"></span>' +
        '<span class="recent-chip-title">' + esc(item.memo.title) + '</span>' +
        '<span class="recent-chip-kind">' + esc(item.kind) + '</span>' +
      '</button>';
    }).join('');
  }

  function recordCopy(memoId, kind) {
    var todayKey = getTodayKey();
    if (!state.today || state.today.date !== todayKey) state.today = { date: todayKey, count: 0 };
    state.today.count += 1;
    writeJSON(STORAGE_KEYS.today, state.today);

    state.recent = [{ id: memoId, at: Date.now(), kind: kind || '发货话术' }].concat(
      state.recent.filter(function (item) { return item.id !== memoId; })
    ).slice(0, 6);
    writeJSON(STORAGE_KEYS.recent, state.recent);

    els.statCopies.textContent = String(state.today.count);
    els.sideToday.textContent = String(state.today.count);
    els.statCopies.classList.remove('pulse');
    void els.statCopies.offsetWidth;
    els.statCopies.classList.add('pulse');
    renderRecent();
  }

  /* ------------------------------ 复制 ------------------------------ */

  function fallbackCopy(value) {
    try {
      var area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-9999px';
      area.style.left = '-9999px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus({ preventScroll: true });
      area.select();
      area.setSelectionRange(0, value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (error) {
      return false;
    }
  }

  function copyText(value) {
    var text = String(value == null ? '' : value);
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function showToast(message, type) {
    var isError = type === 'error';
    els.toastText.textContent = message;
    els.toast.classList.toggle('is-error', isError);
    var use = els.toastIcon.querySelector('use');
    if (use) use.setAttribute('href', isError ? '#i-info' : '#i-check');
    els.toast.classList.add('is-visible');
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 2200);
  }

  function flashCopy(btn) {
    if (!btn) return;
    var label = btn.querySelector('[data-label]');
    if (label && !btn.getAttribute('data-original-label')) btn.setAttribute('data-original-label', label.textContent);
    btn.classList.add('is-copied');
    if (label) label.textContent = '已复制';
    if (btn._copyTimer) window.clearTimeout(btn._copyTimer);
    btn._copyTimer = window.setTimeout(function () {
      btn.classList.remove('is-copied');
      if (label && btn.getAttribute('data-original-label')) label.textContent = btn.getAttribute('data-original-label');
    }, 1600);
  }

  function handleCopy(value, options) {
    var memoId = options.memoId;
    var kind = options.kind;
    var toast = options.toast;
    var btn = options.btn;
    return copyText(value).then(function (ok) {
      if (!ok) {
        showToast('复制失败，请长按文字手动复制', 'error');
        return;
      }
      flashCopy(btn);
      if (memoId) recordCopy(memoId, kind);
      showToast(toast || '已复制');
    });
  }

  function handleCopyAction(actionEl) {
    var action = actionEl.getAttribute('data-action');
    var memoId = actionEl.getAttribute('data-id');
    var memo = memos.filter(function (m) { return m.id === memoId; })[0];
    if (!memo) return Promise.resolve();

    if (action === 'copy-message') {
      return handleCopy(memo.message, {
        memoId: memo.id,
        kind: '发货话术',
        toast: '已复制发货话术 · ' + String(memo.message || '').length + ' 字',
        btn: actionEl
      });
    }
    if (action === 'copy-field') {
      var field = memo.fields[Number(actionEl.getAttribute('data-index'))];
      if (!field) return Promise.resolve();
      return handleCopy(field.value, {
        memoId: memo.id,
        kind: field.label,
        toast: '已复制「' + field.label + '」：' + truncate(field.value, 24),
        btn: actionEl
      });
    }
    if (action === 'copy-fields') {
      if (!memo.fields.length) {
        showToast('这条备忘没有关键信息', 'error');
        return Promise.resolve();
      }
      var text = memo.fields.map(function (f) { return f.label + '：' + f.value; }).join('\n');
      return handleCopy(text, {
        memoId: memo.id,
        kind: '关键信息',
        toast: '已复制全部关键信息（' + memo.fields.length + ' 项）',
        btn: actionEl
      });
    }
    if (action === 'copy-detail-link') {
      var detail = memo.details[Number(actionEl.getAttribute('data-index'))];
      if (!detail || !detail.url) return Promise.resolve();
      return handleCopy(detail.url, {
        memoId: memo.id,
        kind: detail.heading || '在线链接',
        toast: '已复制「' + (detail.heading || '在线链接') + '」链接',
        btn: actionEl
      });
    }
    return Promise.resolve();
  }

  /* ------------------------------ 常用星标 ------------------------------ */

  function toggleStar(memoId, btn) {
    var memo = memos.filter(function (m) { return m.id === memoId; })[0];
    if (!memo) return;
    memo.starred = !memo.starred;
    starOverrides[memo.id] = memo.starred;
    writeJSON(STORAGE_KEYS.stars, starOverrides);

    var active = memo.starred;
    var label = active ? '移出常用' : '加入常用';
    $$('[data-action="toggle-star"][data-id="' + cssEscape(memo.id) + '"]').forEach(function (el) {
      el.classList.toggle('is-starred', active);
      el.setAttribute('aria-pressed', String(active));
      el.setAttribute('aria-label', label);
      el.setAttribute('title', label);
    });
    if (btn) {
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
    }

    updateCounts();
    renderGrid(false);
    showToast(active ? '已加入常用' : '已移出常用');
  }

  /* ------------------------------ 详情抽屉 ------------------------------ */

  function fieldsHTML(memo) {
    return memo.fields.map(function (field, index) {
      var typeClass = field.type === 'link' ? ' field-value--link' : field.type === 'code' ? ' field-value--code' : '';
      var openLink = field.type === 'link'
        ? '<a class="mini-btn" href="' + esc(safeUrl(field.value)) + '" target="_blank" rel="noopener noreferrer">' + icon('arrow-up-right') + '<span>打开</span></a>'
        : '';
      return '<div class="field-row">' +
        '<div class="field-info">' +
          '<span class="field-label">' + esc(field.label) + '</span>' +
          '<span class="field-value' + typeClass + '" title="' + esc(field.value) + '">' + esc(field.value) + '</span>' +
        '</div>' +
        '<div class="field-actions">' +
          openLink +
          '<button type="button" class="mini-btn js-copy" data-action="copy-field" data-id="' + esc(memo.id) + '" data-index="' + index + '">' + icon('copy', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制</span></button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function figureArt(memo, cat, index) {
    var num = pad2(index + 1);
    var color = esc(cat.color || '#B55432');
    var iconName = cat.icon || 'image';
    return '<svg class="figure-art" viewBox="0 0 520 240" role="img" aria-label="' + esc((memo.title || '') + ' 图片描述示意图') + '">' +
      '<rect x="20" y="20" width="480" height="200" rx="16" fill="#FFFDF9" stroke="rgba(30,28,25,0.10)"/>' +
      '<line x1="20" y1="58" x2="500" y2="58" stroke="rgba(30,28,25,0.08)"/>' +
      '<circle cx="42" cy="39" r="4" fill="' + color + '"/>' +
      '<circle cx="56" cy="39" r="4" fill="rgba(30,28,25,0.16)"/>' +
      '<circle cx="70" cy="39" r="4" fill="rgba(30,28,25,0.10)"/>' +
      '<rect x="96" y="32" width="176" height="14" rx="7" fill="rgba(30,28,25,0.05)"/>' +
      '<rect x="42" y="82" width="156" height="13" rx="6.5" fill="rgba(30,28,25,0.17)"/>' +
      '<rect x="42" y="108" width="220" height="9" rx="4.5" fill="rgba(30,28,25,0.085)"/>' +
      '<rect x="42" y="126" width="188" height="9" rx="4.5" fill="rgba(30,28,25,0.085)"/>' +
      '<rect x="42" y="144" width="204" height="9" rx="4.5" fill="rgba(30,28,25,0.085)"/>' +
      '<rect x="42" y="170" width="92" height="28" rx="14" fill="' + color + '"/>' +
      '<rect x="58" y="182" width="60" height="4" rx="2" fill="#FFFDF9" opacity=".86"/>' +
      '<line x1="304" y1="58" x2="304" y2="220" stroke="' + color + '" stroke-opacity=".28" stroke-dasharray="3 5"/>' +
      '<rect x="330" y="80" width="148" height="112" rx="14" fill="' + color + '" fill-opacity=".12"/>' +
      '<rect x="330" y="80" width="148" height="112" rx="14" fill="none" stroke="' + color + '" stroke-opacity=".25"/>' +
      '<use href="#i-' + iconName + '" x="380" y="112" width="48" height="48" fill="none" stroke="' + color + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="438" cy="180" r="5" fill="' + color + '" fill-opacity=".75"/>' +
      '<text x="330" y="208" font-family="SFMono-Regular, Menlo, Consolas, monospace" font-size="9" letter-spacing="1.6" fill="' + color + '" fill-opacity=".7">FIGURE ' + num + '</text>' +
    '</svg>';
  }

  function detailsHTML(memo, cat) {
    return memo.details.map(function (detail, index) {
      var heading = '<h4><span class="item-mark"></span>' + esc(detail.heading || '说明') + '</h4>';

      if (detail.type === 'steps') {
        var items = (detail.items || []).map(function (item, i) {
          return '<li><span class="step-no">' + (i + 1) + '</span><span>' + esc(item) + '</span></li>';
        }).join('');
        return '<section class="detail-item">' + heading + '<ol class="steps-list">' + items + '</ol></section>';
      }

      if (detail.type === 'link') {
        var url = safeUrl(detail.url);
        return '<section class="detail-item">' + heading +
          '<div class="link-card">' +
            '<div class="link-card-icon">' + icon('link') + '</div>' +
            '<div class="link-card-body">' +
              '<span class="link-card-label">ONLINE LINK</span>' +
              '<a class="link-card-url" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(detail.url) + '</a>' +
              (detail.note ? '<p>' + esc(detail.note) + '</p>' : '') +
            '</div>' +
            '<div class="link-card-actions">' +
              '<a class="mini-btn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + icon('arrow-up-right') + '<span>打开链接</span></a>' +
              '<button type="button" class="mini-btn js-copy" data-action="copy-detail-link" data-id="' + esc(memo.id) + '" data-index="' + index + '">' + icon('copy', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制</span></button>' +
            '</div>' +
          '</div>' +
        '</section>';
      }

      if (detail.type === 'image') {
        return '<section class="detail-item">' + heading +
          '<figure class="figure-card">' +
            '<div class="figure-visual">' +
              figureArt(memo, cat, index) +
              '<span class="figure-badge">' + icon('image') + '图片描述</span>' +
            '</div>' +
            '<figcaption>' +
              '<strong>' + esc(detail.caption || '图片说明') + '</strong>' +
              '<p>' + esc(detail.description || '') + '</p>' +
            '</figcaption>' +
          '</figure>' +
        '</section>';
      }

      return '<section class="detail-item">' + heading + '<p>' + esc(detail.body || '') + '</p></section>';
    }).join('');
  }

  function renderDrawer(memo) {
    var cat = categoryMap[memo.category] || { name: '未分类', icon: 'grid', color: '#B55432', tint: '#F6E5DB', soft: '#FBF3EE' };
    els.drawer.style.setProperty('--cat', cat.color);
    els.drawer.style.setProperty('--cat-tint', cat.tint);
    els.drawer.style.setProperty('--cat-soft', cat.soft);

    var tags = memo.tags.map(function (tag) { return '<span class="tag">' + esc(tag) + '</span>'; }).join('');
    var starLabel = memo.starred ? '移出常用' : '加入常用';

    els.drawer.innerHTML =
      '<header class="drawer-head">' +
        '<div class="drawer-topline">' +
          '<span class="cat-pill"><span class="cat-icon">' + icon(cat.icon) + '</span>' + esc(cat.name) + '</span>' +
          '<div class="drawer-head-actions">' +
            '<button type="button" class="star-btn star-btn--lg' + (memo.starred ? ' is-starred' : '') + '" data-action="toggle-star" data-id="' + esc(memo.id) + '" aria-pressed="' + memo.starred + '" aria-label="' + starLabel + '" title="' + starLabel + '">' + icon('star') + '</button>' +
            '<button type="button" class="icon-btn" data-action="close-drawer" aria-label="关闭详情" title="关闭">' + icon('x') + '</button>' +
          '</div>' +
        '</div>' +
        '<h2 class="drawer-title" id="drawerTitle">' + esc(memo.title) + '</h2>' +
        '<p class="drawer-summary">' + esc(memo.summary) + '</p>' +
        '<div class="drawer-meta">' +
          tags +
          '<span class="drawer-updated">' + icon('clock') + '更新于 ' + esc(formatDateDot(memo.updatedAt)) + '</span>' +
        '</div>' +
      '</header>' +
      '<div class="drawer-scroll" id="drawerScroll">' +
        '<section class="detail-block">' +
          '<div class="block-head">' +
            '<h3><span class="block-no">01</span>发货话术</h3>' +
            '<button type="button" class="text-btn js-copy" data-action="copy-message" data-id="' + esc(memo.id) + '">' + icon('copy', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制全文</span></button>' +
          '</div>' +
          '<div class="message-box">' +
            '<div class="message-text">' + esc(memo.message) + '</div>' +
            '<div class="message-foot"><span>共 ' + String(memo.message || '').length + ' 字 · 可直接整段复制发送</span><span>' + esc(cat.name) + '</span></div>' +
          '</div>' +
        '</section>' +
        '<section class="detail-block">' +
          '<div class="block-head">' +
            '<h3><span class="block-no">02</span>关键信息</h3>' +
            '<button type="button" class="text-btn js-copy" data-action="copy-fields" data-id="' + esc(memo.id) + '">' + icon('list', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制全部</span></button>' +
          '</div>' +
          '<div class="field-list">' + fieldsHTML(memo) + '</div>' +
        '</section>' +
        '<section class="detail-block">' +
          '<div class="block-head"><h3><span class="block-no">03</span>详情说明</h3></div>' +
          detailsHTML(memo, cat) +
        '</section>' +
        (memo.note ? '<div class="note-box"><span class="note-icon">' + icon('info') + '</span><div><strong>备注 · NOTE</strong><p>' + esc(memo.note) + '</p></div></div>' : '') +
        '<div class="drawer-footnote"><span>最后更新 ' + esc(formatDateDot(memo.updatedAt)) + '</span><span>编号 ' + esc(memo.id) + '</span></div>' +
      '</div>' +
      '<footer class="drawer-footer">' +
        '<button type="button" class="btn btn-outline js-copy" data-action="copy-fields" data-id="' + esc(memo.id) + '">' + icon('list', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制关键信息</span></button>' +
        '<button type="button" class="btn btn-primary js-copy" data-action="copy-message" data-id="' + esc(memo.id) + '">' + icon('copy', 'icon-main') + icon('check', 'icon-check') + '<span data-label>复制发货话术</span></button>' +
      '</footer>';
  }

  function isDrawerOpen() {
    return !!els.drawerLayer && !els.drawerLayer.hidden && els.drawerLayer.classList.contains('is-open');
  }

  function openDetail(memoId, trigger) {
    var memo = memos.filter(function (m) { return m.id === memoId; })[0];
    if (!memo) return;

    if (state.closingTimer) {
      window.clearTimeout(state.closingTimer);
      state.closingTimer = null;
    }

    if (!isDrawerOpen()) {
      state.lastFocus = trigger || document.activeElement;
      state.currentId = memo.id;
      renderDrawer(memo);
      els.drawerLayer.hidden = false;
      document.body.classList.add('drawer-open');
      void els.drawerLayer.offsetWidth;
      els.drawerLayer.classList.add('is-open');
      var scroll = $('#drawerScroll');
      if (scroll) scroll.scrollTop = 0;
      window.requestAnimationFrame(function () {
        try { els.drawer.focus({ preventScroll: true }); } catch (error) { els.drawer.focus(); }
      });
    } else if (state.currentId !== memo.id) {
      state.currentId = memo.id;
      renderDrawer(memo);
      var scrollAgain = $('#drawerScroll');
      if (scrollAgain) scrollAgain.scrollTop = 0;
      try { els.drawer.focus({ preventScroll: true }); } catch (error) { els.drawer.focus(); }
    }

    try {
      window.history.replaceState(null, '', '#memo/' + encodeURIComponent(memo.id));
    } catch (error) { /* file:// 等环境可能不允许修改地址，忽略 */ }
  }

  function closeDrawer() {
    if (!els.drawerLayer || els.drawerLayer.hidden || !els.drawerLayer.classList.contains('is-open')) return;
    var closingId = state.currentId;
    els.drawerLayer.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    state.currentId = null;

    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (error) { /* 忽略 */ }

    if (state.closingTimer) window.clearTimeout(state.closingTimer);
    state.closingTimer = window.setTimeout(function () {
      els.drawerLayer.hidden = true;
      state.closingTimer = null;
    }, 380);

    var fallbackCard = closingId ? document.querySelector('.memo-card[data-id="' + cssEscape(closingId) + '"] .title-btn') : null;
    if (fallbackCard) {
      fallbackCard.focus({ preventScroll: true });
    } else if (state.lastFocus && document.body.contains(state.lastFocus) && typeof state.lastFocus.focus === 'function') {
      try { state.lastFocus.focus({ preventScroll: true }); } catch (error) { /* 忽略 */ }
    } else {
      var activeFilter = document.querySelector('[data-filter].is-active');
      if (activeFilter) {
        try { activeFilter.focus({ preventScroll: true }); } catch (error) { /* 忽略 */ }
      }
    }
  }

  function getFocusable() {
    return $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', els.drawer).filter(function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }

  function trapFocus(event) {
    var items = getFocusable();
    if (!items.length) {
      event.preventDefault();
      els.drawer.focus();
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;

    if (!els.drawer.contains(active)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey) {
      if (active === first || active === els.drawer) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function syncFromHash() {
    var match = window.location.hash.match(/^#memo\/(.+)$/);
    if (match) {
      var id;
      try { id = decodeURIComponent(match[1]); } catch (error) { id = match[1]; }
      if (memos.some(function (m) { return m.id === id; }) && (state.currentId !== id || !isDrawerOpen())) {
        openDetail(id, null);
      }
    } else if (isDrawerOpen()) {
      closeDrawer();
    }
  }

  /* ------------------------------ 事件绑定 ------------------------------ */

  document.addEventListener('click', function (event) {
    var filterEl = event.target.closest('[data-filter]');
    if (filterEl) {
      setFilter(filterEl.getAttribute('data-filter'));
      return;
    }

    var actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      var action = actionEl.getAttribute('data-action');
      if (action === 'open-detail') {
        openDetail(actionEl.getAttribute('data-id'), actionEl);
      } else if (action === 'close-drawer') {
        closeDrawer();
      } else if (action === 'toggle-star') {
        toggleStar(actionEl.getAttribute('data-id'), actionEl);
      } else if (action === 'clear-search') {
        clearSearch();
      } else if (action === 'reset-all') {
        resetAll();
      } else if (action.indexOf('copy-') === 0) {
        handleCopyAction(actionEl).catch(function () {
          showToast('复制失败，请长按文字手动复制', 'error');
        });
      }
      return;
    }

    var card = event.target.closest('.memo-card');
    if (card && !event.target.closest('button, a, input, textarea, select, label')) {
      var selection = window.getSelection ? String(window.getSelection()) : '';
      if (selection.length > 0) return;
      openDetail(card.getAttribute('data-id'), card.querySelector('.title-btn') || card);
    }
  });

  els.searchInput.addEventListener('input', function () {
    state.query = els.searchInput.value;
    els.searchClear.hidden = state.query.length === 0;
    renderGrid(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (isDrawerOpen()) {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (document.activeElement === els.searchInput && els.searchInput.value) {
        event.preventDefault();
        clearSearch();
        return;
      }
      return;
    }

    if (isDrawerOpen()) {
      if (event.key === 'Tab') trapFocus(event);
      return;
    }

    var target = event.target;
    var typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    var isSlash = event.key === '/';
    var isCmdK = (event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === 'k';
    if (!typing && (isSlash || isCmdK)) {
      event.preventDefault();
      els.searchInput.focus();
      els.searchInput.select();
    }
  });

  window.addEventListener('hashchange', syncFromHash);

  /* ------------------------------ 启动 ------------------------------ */

  function init() {
    renderToday();
    buildNav();
    updateCounts();
    updateFilterStates();
    renderGrid(true);
    renderRecent();
    els.searchClear.hidden = true;
    els.drawerLayer.hidden = true;

    if (window.location.hash.indexOf('#memo/') === 0) {
      window.setTimeout(syncFromHash, 280);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

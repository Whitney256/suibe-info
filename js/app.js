/* SUIBE 隐形信息日报 · 应用逻辑
 * 视图：home（今日情报）/ market（信息速览）/ kb（知识卡）/ chat（小贸）
 * 数据来自 js/data-news.js 与 js/data-kb.js
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var modal = document.getElementById("modal");
  var modalContent = document.getElementById("modalContent");

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function dirCls(d) { return d === "up" || d === "down" || d === "flat" ? d : "flat"; }

  /* ── 视图：今日日报 ── */
  function viewHome() {
    var html = "";
    html += '<section class="card issue-head">' +
      '<div><span class="issue-date">' + esc(ISSUE.date) + " " + esc(ISSUE.weekday) + "</span>" +
      '<span class="issue-no">第 ' + ISSUE.dayNo + ' 期 · 约 ' + ISSUE.readMin + ' 分钟读完</span></div>' +
      '<h2 class="issue-title">' + esc(ISSUE.headline) + "</h2>" +
      '<p class="digest">' + esc(ISSUE.digest) + "</p>" +
      '<div class="issue-meta"><span>📊 ' + TILES.length + " 个关键速览</span><span>📰 " + NEWS.length +
      " 条深度解读</span><span>✏️ " + QUIZ.length + " 道小测</span></div></section>";

    html += '<h2 style="font-size:15px;margin:4px 2px 12px">📰 今日重点解读</h2>';
    NEWS.forEach(function (n) {
      html += '<article class="news-item" data-id="' + n.id + '">' +
        '<div class="n-top"><span class="tag ' + n.tagCls + '">' + esc(n.tag) + "</span>" +
        '<span class="min-badge">' + "★".repeat(n.min) + "</span>" +
        '<span class="n-time">' + esc(n.time) + "</span></div>" +
        "<h3>" + esc(n.title) + "</h3>" +
        '<p class="n-sub">' + esc(n.sub) + "</p>" +
        '<div class="n-more">展开深度解读 →</div></article>';
    });
    html += quizHTML();
    html += '<p class="disclaimer">本页信息基于学校官网等公开渠道整理，标「待核实」的请以学院/当年宣讲为准</p>';
    app.innerHTML = html;
  }

  /* ── 测验 ── */
  function quizHTML() {
    var html = '<section class="card"><h2>✏️ 今日随堂测</h2>';
    QUIZ.forEach(function (q, qi) {
      html += '<div class="quiz-item" data-qi="' + qi + '">' +
        '<div class="q-text">' + (qi + 1) + ". " + esc(q.q) + "</div>";
      q.opts.forEach(function (opt, oi) {
        html += '<button class="quiz-opt" data-oi="' + oi + '">' +
          String.fromCharCode(65 + oi) + ". " + esc(opt) + "</button>";
      });
      html += '<div class="quiz-why hidden"></div></div>';
    });
    html += "</section>";
    return html;
  }

  function handleQuizClick(btn) {
    var item = btn.closest(".quiz-item");
    var qi = +item.getAttribute("data-qi");
    var oi = +btn.getAttribute("data-oi");
    if (item.getAttribute("data-done")) return;
    item.setAttribute("data-done", "1");
    var q = QUIZ[qi];
    var opts = item.querySelectorAll(".quiz-opt");
    opts.forEach(function (b, i) {
      if (i === q.ans) b.classList.add("correct");
      else if (i === oi) b.classList.add("wrong");
    });
    var why = item.querySelector(".quiz-why");
    why.classList.remove("hidden");
    why.innerHTML = (oi === q.ans ? "✅ 答对了！" : "❌ 再想想～正确答案是 " + String.fromCharCode(65 + q.ans) + "。") + esc(q.why);
  }

  /* ── 视图：行情 ── */
  function viewMarket() {
    var html = '<h2 style="font-size:15px;margin:4px 2px 12px">📈 ' + esc(ISSUE.date) + " 行情快照</h2>";
    html += '<div class="tiles">';
    TILES.forEach(function (t) {
      html += '<div class="tile ' + dirCls(t.dir) + '">' +
        '<div class="t-name">' + esc(t.name) + "</div>" +
        '<div class="t-val">' + esc(t.val) + "</div>" +
        '<div class="t-chg">' + esc(t.chg) + "</div>" +
        '<div class="t-note">' + esc(t.note) + "</div></div>";
    });
    html += "</div>";
    html += '<p class="disclaimer">仅汇总学校公开信息，具体名额/比例/待遇以官方与当年宣讲为准</p>';
    app.innerHTML = html;
  }

  /* ── 视图：知识卡 ── */
  function viewKb() {
    var html = '<h2 style="font-size:15px;margin:4px 2px 12px">🧠 知识卡片（' + CARDS.length + '）</h2><div class="kb-grid">';
    CARDS.forEach(function (c) {
      html += '<div class="kb-card"><div class="k-icon">' + c.icon + "</div>" +
        '<div class="k-name">' + esc(c.name) + "</div>" +
        '<div class="k-text">' + esc(c.text) + "</div></div>";
    });
    html += "</div>";
    app.innerHTML = html;
  }

  /* ── 视图：钱多多 ── */
  var chatHistory = [];
  function viewChat() {
    app.innerHTML =
      '<section class="card chat-box">' +
      '<h2>🤖 小贸 · 校园信息助手</h2>' +
      '<div class="chat-scroll" id="chatScroll"></div>' +
      '<div class="chip-row" id="chipRow"></div>' +
      '<div class="chat-input"><input id="chatText" type="text" placeholder="问我任何校园信息问题…" maxlength="120">' +
      '<button id="chatSend">发送</button></div>' +
      '<p class="disclaimer">小贸基于信息库回答，具体以学校官方为准</p></section>';

    var chips = ["毕马威班怎么回事？", "有哪些校企定制班？", "交换生怎么申请？", "海外交流资助多少？", "建行班/中行班"];
    var chipRow = document.getElementById("chipRow");
    chips.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "chip"; b.textContent = c;
      b.addEventListener("click", function () { sendChat(c); });
      chipRow.appendChild(b);
    });

    var scroll = document.getElementById("chatScroll");
    if (!chatHistory.length) {
      addMsg("bot", "你好呀，我是小贸 🎓 校企班、实习、交换、资助、毕马威班这些学校信息都可以问我～拿不准的我会标「待核实」，具体以学院通知为准。");
      renderChips();
    } else {
      chatHistory.forEach(function (m) { appendMsg(m.role, m.text); });
    }
    scroll.scrollTop = scroll.scrollHeight;

    document.getElementById("chatSend").addEventListener("click", function () {
      var input = document.getElementById("chatText");
      var v = input.value.trim();
      if (v) { input.value = ""; sendChat(v); }
    });
    document.getElementById("chatText").addEventListener("keydown", function (e) {
      if (e.key === "Enter") document.getElementById("chatSend").click();
    });
  }

  function addMsg(role, text) {
    chatHistory.push({ role: role, text: text });
    appendMsg(role, text);
  }
  function appendMsg(role, text) {
    var scroll = document.getElementById("chatScroll");
    if (!scroll) return;
    var div = document.createElement("div");
    div.className = "msg " + (role === "user" ? "user" : "bot");
    div.innerHTML = role === "user"
      ? '<div class="bubble">' + esc(text) + "</div>"
      : '<div class="avatar">🎓</div><div class="bubble">' + esc(text) + "</div>";
    scroll.appendChild(div);
    scroll.scrollTop = scroll.scrollHeight;
  }
  function renderChips() { /* chips 已静态渲染 */ }

  function sendChat(q) {
    addMsg("user", q);
    setTimeout(function () {
      var a = answerFromKB(q);
      addMsg("bot", a);
    }, 350);
  }

  function answerFromKB(q) {
    var lower = q.toLowerCase();
    var best = null, bestScore = 0;
    KB.forEach(function (entry) {
      var score = 0;
      entry.keys.forEach(function (k) {
        if (lower.indexOf(k.toLowerCase()) !== -1) score += k.length;
      });
      if (score > bestScore) { bestScore = score; best = entry; }
    });
    if (best) return best.a;
    return "这个问题我暂时没在信息库里找到现成答案 🤔 可以换个说法，比如问我：毕马威班、校企班、交换生、资助、建行班、实习……也可以直接在对话框里让我去查学校官网。";
  }

  /* ── 新闻详情弹层 ── */
  function openNews(id) {
    var n = null;
    NEWS.forEach(function (x) { if (x.id === id) n = x; });
    if (!n) return;
    var html = '<div class="detail">' +
      '<div><span class="tag ' + n.tagCls + '">' + esc(n.tag) + "</span>" +
      '<span class="min-badge" style="margin-left:8px">重要度 ' + "★".repeat(n.min) + "</span>" +
      '<span class="n-time" style="margin-left:8px">' + esc(n.time) + "</span></div>" +
      "<h2>" + esc(n.title) + "</h2>" +
      '<p class="d-sub">' + esc(n.sub) + "</p>" +
      '<ul class="d-tiles">' + n.tiles.map(function (t) { return "<li>· " + esc(t) + "</li>"; }).join("") + "</ul>" +
      '<div class="sec-title">事项详情</div>' + n.what.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      '<div class="sec-title">怎么解读</div>' + n.why.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      '<div class="sec-title">因果链</div><ul class="chain">' + n.chain.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" +
      '<div class="sec-title">对你的意义</div><div class="impact-box">' +
      '<div class="imp a"><b>🎯 适合谁</b>' + esc(n.impact.a) + "</div>" +
      '<div class="imp life"><b>📌 行动提示</b>' + esc(n.impact.life) + "</div></div>" +
      '<div class="sec-title">概念拆解</div>' + n.concepts.map(function (c) {
        return '<div class="concept"><div class="c-name">' + esc(c.name) + "</div>" +
          '<p><span class="c-label">是什么：</span>' + esc(c.def) + "</p>" +
          '<p><span class="c-label">今日案例：</span>' + esc(c.case) + "</p>" +
          '<p class="c-memo"><span class="c-label">避坑提醒：</span>' + esc(c.memo) + "</p></div>";
      }).join("") +
      '<div class="sec-title">可以追问的三件事</div><ul class="dodo">' + n.dodo.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" +
      '<p class="disclaimer">以上信息来自学校公开渠道，具体以学院/当年通知为准</p>' +
      '<button class="back-btn" id="detailClose">收起</button></div>';
    modalContent.innerHTML = html;
    modal.classList.remove("hidden");
    document.getElementById("detailClose").addEventListener("click", closeModal);
  }
  function closeModal() {
    modal.classList.add("hidden");
    modalContent.innerHTML = "";
  }

  /* ── 路由与事件 ── */
  var views = { home: viewHome, market: viewMarket, kb: viewKb, chat: viewChat };
  function switchView(name) {
    document.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-view") === name);
    });
    (views[name] || viewHome)();
    window.scrollTo(0, 0);
  }

  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () { switchView(t.getAttribute("data-view")); });
  });
  app.addEventListener("click", function (e) {
    var quizBtn = e.target.closest(".quiz-opt");
    if (quizBtn) { handleQuizClick(quizBtn); return; }
    var newsItem = e.target.closest(".news-item");
    if (newsItem) openNews(newsItem.getAttribute("data-id"));
  });
  document.getElementById("modalClose").addEventListener("click", closeModal);
  modal.querySelector(".modal-mask").addEventListener("click", closeModal);

  switchView("home");

  /* ── PWA ── */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
    /* 新版 Service Worker 接管时自动刷新一次，确保立刻展示当天最新内容 */
    var swReloaded = sessionStorage.getItem("qdd-sw-reloaded");
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!swReloaded) {
        sessionStorage.setItem("qdd-sw-reloaded", "1");
        location.reload();
      }
    });
  }
})();

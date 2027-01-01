
(function () {
  "use strict";

  /* ---------- 1. 移动端导航折叠 ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");
  navToggle.addEventListener("click", function () {
    var isOpen = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
  mainNav.addEventListener("click", function (e) {
    if (e.target.tagName === "A" && window.innerWidth < 900) {
      mainNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- 2. Toast ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  }

  /* ---------- 3. 搜索 + 标签筛选 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll("#caseGrid .case-card"));
  var chipGroup = document.getElementById("chipGroup");
  var chips = Array.prototype.slice.call(chipGroup.querySelectorAll(".chip"));
  var searchInput = document.getElementById("caseSearch");
  var filterHint = document.getElementById("filterHint");
  var emptyState = document.getElementById("emptyState");
  var activeFilter = "all";

  function applyFilter() {
    var kw = (searchInput.value || "").trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      var tagOk = activeFilter === "all" || tags.indexOf(activeFilter) > -1;
      var text = (card.textContent || "").toLowerCase();
      var kwOk = kw === "" || text.indexOf(kw) > -1;
      var visible = tagOk && kwOk;
      if (visible) {
        card.removeAttribute("hidden");
        shown++;
      } else {
        card.setAttribute("hidden", "hidden");
      }
    });
    var label = activeFilter === "all" ? "全部业态" : chips.filter(function (c) { return c.getAttribute("data-filter") === activeFilter; })[0].textContent;
    filterHint.textContent = kw
      ? "在“" + label + "”中搜索“" + kw + "”，匹配到 " + shown + " 条内容记录。"
      : "当前展示“" + label + "”共 " + shown + " 条内容记录。";
    emptyState.classList.toggle("show", shown === 0);
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter");
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      applyFilter();
    });
  });

  var searchTimer = null;
  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilter, 160);
  });
  applyFilter();

  /* ---------- 4. 点赞与收藏状态 ---------- */
  document.querySelectorAll(".like-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var countEl = btn.querySelector(".like-count");
      var textEl = btn.querySelector(".like-text");
      var icoEl = btn.querySelector(".ico");
      var pressed = btn.getAttribute("aria-pressed") === "true";
      var base = parseInt(countEl.getAttribute("data-base") || countEl.textContent, 10);
      if (!countEl.getAttribute("data-base")) {
        countEl.setAttribute("data-base", String(base));
      }
      if (pressed) {
        btn.setAttribute("aria-pressed", "false");
        countEl.textContent = String(base);
        textEl.textContent = "点赞";
        icoEl.textContent = "♡";
      } else {
        btn.setAttribute("aria-pressed", "true");
        countEl.textContent = String(base + 1);
        textEl.textContent = "已赞";
        icoEl.textContent = "♥";
      }
    });
  });

  document.querySelectorAll(".save-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pressed = btn.getAttribute("aria-pressed") === "true";
      var textEl = btn.querySelector(".save-text");
      var icoEl = btn.querySelector(".ico");
      if (pressed) {
        btn.setAttribute("aria-pressed", "false");
        textEl.textContent = "收藏";
        icoEl.textContent = "☆";
        showToast("已取消收藏");
      } else {
        btn.setAttribute("aria-pressed", "true");
        textEl.textContent = "已收藏";
        icoEl.textContent = "★";
        showToast("已加入收藏");
      }
    });
  });

  /* ---------- 5. FAQ 展开折叠 ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    q.addEventListener("click", function () {
      var expanded = q.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".faq-item").forEach(function (other) {
        if (other !== item && other.classList.contains("open")) {
          other.classList.remove("open");
          other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        }
      });
      if (expanded) {
        item.classList.remove("open");
        q.setAttribute("aria-expanded", "false");
      } else {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- 6. 弹窗（作者信息 / 咨询入口） ---------- */
  var modalMask = document.getElementById("modalMask");
  var modalBody = document.getElementById("modalBody");
  var modalClose = document.getElementById("modalClose");
  var lastFocused = null;

  function openModal(html) {
    lastFocused = document.activeElement;
    modalBody.innerHTML = html;
    modalMask.classList.add("show");
    modalClose.focus();
  }
  function closeModal() {
    modalMask.classList.remove("show");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.getElementById("authorBtn").addEventListener("click", function () {
    openModal(
      '<div class="author-line">' +
        '<img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=160&q=70" alt="大象餐谋传媒项目沟通场景照片">' +
        '<div><b>大象餐谋传媒项目组</b><span>餐饮品牌策划 / 内容运营</span></div>' +
      '</div>' +
      '<h3 id="modalTitle">团队协作方式</h3>' +
      '<p>项目由定位策划、视觉执行与内容运营三个角色共同配合，每位成员固定对应具体模块，沟通时不需要反复转述背景。项目启动前会明确阶段目标与交付清单。</p>'
    );
  });

  document.getElementById("consultBtn").addEventListener("click", function () {
    openModal(
      '<h3 id="modalTitle">咨询入口</h3>' +
      '<p>请准备好三项信息：门店类型与所在区域、当前最想解决的问题、可投入的预算区间。大象餐谋传媒收到后会先做初步判断，再约定沟通时间。</p>' +
      '<p>工作时间：周一至周六 10:00–19:00。若门店需要现场走访，可提前说明方便的时间段。</p>'
    );
  });

  var headerCta = document.getElementById("headerCta");
  if (headerCta) {
    headerCta.addEventListener("click", function () {
      document.getElementById("contact").scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("已定位到咨询区域");
    });
  }

  modalClose.addEventListener("click", closeModal);
  modalMask.addEventListener("click", function (e) {
    if (e.target === modalMask) { closeModal(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modalMask.classList.contains("show")) {
      closeModal();
    }
  });

  /* ---------- 7. 复制链接 ---------- */
  document.getElementById("copyLinkBtn").addEventListener("click", function () {
    var url = window.location.href;
    var done = function () { showToast("本页链接已复制"); };
    var fail = function () { showToast("复制未成功，请手动复制地址栏链接"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () {
        fallbackCopy(url) ? done() : fail();
      });
    } else {
      fallbackCopy(url) ? done() : fail();
    }
  });

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  /* ---------- 8. 回到顶部 ---------- */
  var toTop = document.getElementById("toTop");
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () {
      if (window.pageYOffset > 420) {
        toTop.classList.add("show");
      } else {
        toTop.classList.remove("show");
      }
      ticking = false;
    });
  }, { passive: true });

  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();

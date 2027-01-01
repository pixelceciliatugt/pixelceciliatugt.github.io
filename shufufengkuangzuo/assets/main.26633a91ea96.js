
(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function () {
    var open = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '收起' : '菜单';
  });
  siteNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && window.innerWidth < 900) {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.textContent = '菜单';
    }
  });

  /* 2. 筛选 + 搜索 */
  var searchInput = document.getElementById('searchInput');
  var chipGroup = document.getElementById('chipGroup');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var resultCount = document.getElementById('resultCount');
  var emptyState = document.getElementById('emptyState');
  var activeTag = 'all';

  function applyFilter() {
    var q = searchInput.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var tag = card.getAttribute('data-tag');
      var kw = (card.getAttribute('data-keywords') || '').toLowerCase();
      var text = card.textContent.toLowerCase();
      var matchTag = activeTag === 'all' || tag === activeTag;
      var matchQuery = q === '' || kw.indexOf(q) !== -1 || text.indexOf(q) !== -1;
      var ok = matchTag && matchQuery;
      card.classList.toggle('hidden', !ok);
      if (ok) visible++;
    });
    resultCount.textContent = '共 ' + visible + ' 个话题';
    emptyState.style.display = visible === 0 ? 'block' : 'none';
  }

  chipGroup.addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    Array.prototype.forEach.call(chipGroup.querySelectorAll('.chip'), function (c) {
      c.classList.remove('active');
    });
    btn.classList.add('active');
    activeTag = btn.getAttribute('data-tag');
    applyFilter();
  });

  searchInput.addEventListener('input', applyFilter);

  /* 3. 点赞与收藏 */
  document.getElementById('cardGrid').addEventListener('click', function (e) {
    var likeBtn = e.target.closest('.like-btn');
    var favBtn = e.target.closest('.fav-btn');

    if (likeBtn) {
      var b = likeBtn.querySelector('b');
      var base = parseInt(likeBtn.getAttribute('data-count'), 10);
      var pressed = likeBtn.getAttribute('aria-pressed') === 'true';
      var next = pressed ? base : base + 1;
      b.textContent = next;
      likeBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      likeBtn.classList.toggle('on', !pressed);
      showToast(pressed ? '已取消点赞' : '已点赞，感谢反馈');
      return;
    }

    if (favBtn) {
      var on = favBtn.getAttribute('aria-pressed') === 'true';
      favBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
      favBtn.classList.toggle('on', !on);
      favBtn.textContent = on ? '收藏' : '已收藏';
      showToast(on ? '已取消收藏' : '已加入收藏');
    }
  });

  /* 4. FAQ 折叠 */
  document.getElementById('faqList').addEventListener('click', function (e) {
    var q = e.target.closest('.faq-q');
    if (!q) return;
    var item = q.parentElement;
    var isOpen = item.classList.contains('open');
    item.classList.toggle('open', !isOpen);
    q.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    q.querySelector('.arrow').textContent = isOpen ? '+' : '+';
  });

  /* 5. 复制链接 / 分享 / 反馈弹窗 */
  document.getElementById('copyLinkBtn').addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('页面链接已复制');
      }, function () {
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      showToast('当前浏览器不支持自动复制，请手动复制地址栏链接');
    }
  });

  document.getElementById('shareBtn').addEventListener('click', function () {
    showToast('可通过浏览器菜单分享本页，请勿分享给未成年人');
  });

  var modalMask = document.getElementById('modalMask');
  var modalInput = document.getElementById('modalInput');
  var modalTitle = document.getElementById('modalTitle');
  var modalDesc = document.getElementById('modalDesc');

  function openModal(title, desc, placeholder) {
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalInput.value = '';
    modalInput.placeholder = placeholder;
    modalMask.classList.add('show');
    modalInput.focus();
  }
  function closeModal() {
    modalMask.classList.remove('show');
  }

  document.getElementById('reportBtn').addEventListener('click', function () {
    openModal('问题反馈', '请简要描述您遇到的问题，例如不当链接或内容边界问题。', '输入反馈内容');
  });

  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('modalConfirm').addEventListener('click', function () {
    var v = modalInput.value.trim();
    if (!v) {
      showToast('请先填写反馈内容');
      return;
    }
    closeModal();
    showToast('反馈已记录，感谢您的说明');
  });
  modalMask.addEventListener('click', function (e) {
    if (e.target === modalMask) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalMask.classList.contains('show')) closeModal();
  });

  /* 6. 回到顶部 */
  var toTop = document.getElementById('toTop');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 420) {
      toTop.classList.add('show');
    } else {
      toTop.classList.remove('show');
    }
  }, { passive: true });
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  applyFilter();
})();

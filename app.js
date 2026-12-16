(function () {
  var WA = '201224945756';
  var cart = new Map();
  var body = document.body;
  var fab = document.getElementById('fab');
  var fabn = document.getElementById('fabn');
  var drawer = document.getElementById('cart');
  var ovl = document.getElementById('ovl');
  var cartBody = document.getElementById('cartbody');
  var totalEl = document.getElementById('total');
  var waLink = document.getElementById('wa');
  var notes = document.getElementById('notes');
  var q = document.getElementById('q');
  var qclear = document.getElementById('qclear');
  var result = document.getElementById('result');
  var emptyEl = document.getElementById('empty');
  var sections = Array.prototype.slice.call(document.querySelectorAll('.cat'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));

  function money(n) { return String(n); }

  function render() {
    var count = 0, total = 0;
    cart.forEach(function (v) { count += v.qty; total += v.qty * v.price; });
    fabn.textContent = count;
    fabn.hidden = count === 0;
    totalEl.textContent = money(total);
    if (!count) {
      cartBody.innerHTML = '<p class="cart-empty">السلة فاضية.<br>اضغط على + جنب أي صنف تضيفه.</p>';
    } else {
      var rows = [];
      cart.forEach(function (v, k) {
        rows.push('<div class="ci"><div class="ci-n"><b>' + v.name + '</b><span>' + v.price + ' × ' + v.qty + '</span></div>' +
          '<div class="qty"><button type="button" data-dec="' + k + '" aria-label="أقل">−</button><b>' + v.qty + '</b>' +
          '<button type="button" data-inc="' + k + '" aria-label="أكثر">+</button></div>' +
          '<span class="ci-t">' + (v.price * v.qty) + '</span></div>');
      });
      cartBody.innerHTML = rows.join('');
    }
    var lines = ['طلب من منيو وادي القمر', '----------------'];
    cart.forEach(function (v) { lines.push(v.qty + ' × ' + v.name + ' = ' + (v.price * v.qty)); });
    if (count) {
      lines.push('----------------');
      lines.push('الإجمالي: ' + total);
      var note = notes.value.trim();
      if (note) { lines.push('ملاحظات: ' + note); }
    }
    waLink.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function add(name, price) {
    var key = name + '|' + price;
    var cur = cart.get(key);
    if (cur) { cur.qty++; } else { cart.set(key, { name: name, price: price, qty: 1 }); }
    render();
    fab.classList.add('bump');
    setTimeout(function () { fab.classList.remove('bump'); }, 220);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add]');
    if (t) { add(t.getAttribute('data-name'), Number(t.getAttribute('data-price'))); return; }
    var inc = e.target.closest('[data-inc]');
    if (inc) { var k = inc.getAttribute('data-inc'); cart.get(k).qty++; render(); return; }
    var dec = e.target.closest('[data-dec]');
    if (dec) {
      var k2 = dec.getAttribute('data-dec'), it = cart.get(k2);
      if (it.qty > 1) { it.qty--; } else { cart.delete(k2); }
      render(); return;
    }
  });

  function openCart() {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    ovl.hidden = false;
    body.classList.add('lock');
  }
  function closeCart() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    ovl.hidden = true;
    body.classList.remove('lock');
  }
  fab.addEventListener('click', function () { if (cart.size) { openCart(); } else { document.getElementById('c-coffee').scrollIntoView(); } });
  document.getElementById('cartclose').addEventListener('click', closeCart);
  ovl.addEventListener('click', closeCart);
  document.getElementById('clear').addEventListener('click', function () { cart.clear(); render(); });
  notes.addEventListener('input', render);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCart(); } });

  /* search */
  function norm(s) {
    return s.toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  }
  function filter() {
    var term = norm(q.value.trim());
    qclear.hidden = !term;
    if (!term) {
      sections.forEach(function (s) { s.classList.remove('hide'); });
      Array.prototype.forEach.call(document.querySelectorAll('.dish'), function (d) { d.classList.remove('hide'); });
      result.hidden = true; emptyEl.hidden = true;
      return;
    }
    var shown = 0;
    sections.forEach(function (s) {
      var hit = 0;
      Array.prototype.forEach.call(s.querySelectorAll('.dish'), function (d) {
        var m = norm(d.getAttribute('data-key')).indexOf(term) > -1;
        d.classList.toggle('hide', !m);
        if (m) { hit++; }
      });
      s.classList.toggle('hide', hit === 0);
      shown += hit;
    });
    result.hidden = false;
    result.textContent = shown + ' نتيجة لـ «' + q.value.trim() + '»';
    emptyEl.hidden = shown !== 0;
  }
  q.addEventListener('input', filter);
  qclear.addEventListener('click', function () { q.value = ''; filter(); q.focus(); });

  /* active chip */
  var byId = {};
  chips.forEach(function (c) { byId[c.getAttribute('href').slice(1)] = c; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          chips.forEach(function (c) { c.classList.remove('on'); });
          var c = byId[en.target.id];
          if (c) {
            c.classList.add('on');
            var nav = document.getElementById('chips');
            var left = c.offsetLeft - nav.clientWidth / 2 + c.clientWidth / 2;
            nav.scrollTo({ left: left, behavior: 'smooth' });
          }
        }
      });
    }, { rootMargin: '-140px 0px -60% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
    });
  });

  render();
})();

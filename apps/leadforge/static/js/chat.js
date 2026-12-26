(function () {
  var log = document.getElementById('msgs'), form = document.getElementById('chat-form'), input = document.getElementById('chat-input');
  if (!form) return;
  var token = document.querySelector('meta[name=_csrf]').content, header = document.querySelector('meta[name=_csrf_header]').content;
  function add(cls, text) { var d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function table(rows) {
    var t = document.createElement('table'); t.innerHTML = '<tr><th>Lead</th><th>City</th><th>Score</th><th>Status</th><th>Fit</th><th>Site</th></tr>';
    rows.forEach(function (r) {
      var tr = document.createElement('tr'), a = document.createElement('a');
      a.href = '/leads/' + r.id; a.textContent = r.name;
      var c = document.createElement('td'); c.appendChild(a); tr.appendChild(c);
      [r.city, r.score, r.status, r.fit, r.website || 'none'].forEach(function (v) { var td = document.createElement('td'); td.textContent = v == null ? '' : v; tr.appendChild(td); });
      t.appendChild(tr);
    });
    var wrap = document.createElement('div'); wrap.className = 'm b'; wrap.style.maxWidth = '100%'; wrap.appendChild(t); log.appendChild(wrap); log.scrollTop = log.scrollHeight;
  }
  var shown = {};
  function act(url, box, label) {
    var h = {}; h[header] = token;
    box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    fetch(url, { method: 'POST', headers: h }).then(function (r) { return r.json(); })
      .then(function (d) { box.querySelector('.res').textContent = label + ': ' + d.result; })
      .catch(function (e) { box.querySelector('.res').textContent = 'Error: ' + e.message; });
  }
  function pendingCard(p) {
    if (shown[p.id]) return; shown[p.id] = true;
    var box = document.createElement('div'); box.className = 'm b';
    var t = document.createElement('div'); t.textContent = 'Needs your confirmation: ' + p.summary; t.style.whiteSpace = 'pre-wrap'; box.appendChild(t);
    var ok = document.createElement('button'); ok.textContent = 'Confirm'; ok.addEventListener('click', function () { act('/chat/confirm/' + p.id, box, 'Result'); });
    var no = document.createElement('button'); no.textContent = 'Cancel'; no.className = 'sec'; no.addEventListener('click', function () { act('/chat/cancel/' + p.id, box, 'Result'); });
    var res = document.createElement('div'); res.className = 'res small';
    box.appendChild(ok); box.appendChild(no); box.appendChild(res); log.appendChild(box); log.scrollTop = log.scrollHeight;
  }
  function send(text) {
    add('u', text); var wait = add('b', '...');
    var h = { 'Content-Type': 'application/json' }; h[header] = token;
    fetch('/chat/message', { method: 'POST', headers: h, body: JSON.stringify({ message: text }) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { wait.textContent = d.reply; if (d.leads && d.leads.length) table(d.leads); (d.pending || []).forEach(pendingCard); })
      .catch(function (e) { wait.textContent = 'Error: ' + e.message; });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (v) { input.value = ''; send(v); } });
  document.querySelectorAll('.chip').forEach(function (c) { c.addEventListener('click', function () { send(c.textContent); }); });
  add('b', 'Hi! Ask me to find leads, show hot leads, draft emails, audit a site or show stats. Type "help" for examples.');
})();

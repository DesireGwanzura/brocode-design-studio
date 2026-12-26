// CSP-safe client interactions (zero inline scripts or inline event handlers).
(function () {
  function csrfInfo() {
    var tok = document.querySelector('meta[name="_csrf"]');
    var hdr = document.querySelector('meta[name="_csrf_header"]');
    return { token: tok ? tok.getAttribute('content') : '', header: hdr ? hdr.getAttribute('content') : 'X-CSRF-TOKEN' };
  }

  // ---- Toast Helper ----
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('lfToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  // ---- Collapsible Sidebar (persisted in localStorage) ----
  var shell = document.querySelector('.shell');
  var sidebarToggle = document.getElementById('lfSidebarToggle');
  function applySidebarState(collapsed) {
    if (!shell) return;
    shell.classList.toggle('is-collapsed', collapsed);
  }
  if (shell) {
    try { applySidebarState(localStorage.getItem('lf.sidebarCollapsed') === '1'); } catch (e) {}
  }
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function () {
      var next = !shell.classList.contains('is-collapsed');
      applySidebarState(next);
      try { localStorage.setItem('lf.sidebarCollapsed', next ? '1' : '0'); } catch (e) {}
    });
  }

  // ---- Cmd+K / Ctrl+K Global Search Shortcut ----
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      var s = document.getElementById('lfGlobalSearch');
      if (s) { e.preventDefault(); s.focus(); s.select(); }
    }
  });

  document.addEventListener('submit', function (e) {
    var msg = e.target.getAttribute && e.target.getAttribute('data-confirm');
    if (msg && !window.confirm(msg)) e.preventDefault();
  });

  document.addEventListener('change', function (e) {
    var sel = e.target.getAttribute && e.target.getAttribute('data-select-all');
    if (sel) document.querySelectorAll(sel).forEach(function (c) { c.checked = e.target.checked; });
    if (e.target.hasAttribute('data-email-preview-opt')) refreshEmailPreview();
  });

  document.querySelectorAll('form[data-autosubmit]').forEach(function (f) {
    setTimeout(function () { f.submit(); }, 400);
  });

  // ---- Leads Table / Kanban switcher ----
  function setLeadView(v) {
    try { localStorage.setItem('lf.leadView', v); } catch (e) {}
    var t = document.getElementById('leadsTableWrap');
    var k = document.getElementById('leadsKanbanWrap');
    var bt = document.getElementById('btnTable');
    var bk = document.getElementById('btnKanban');
    if (!t || !k) return;
    if (v === 'kanban') {
      t.classList.add('is-hidden');
      k.classList.remove('is-hidden');
      if (bk) bk.className = 'btn sm';
      if (bt) bt.className = 'btn sec sm';
    } else {
      t.classList.remove('is-hidden');
      k.classList.add('is-hidden');
      if (bt) bt.className = 'btn sm';
      if (bk) bk.className = 'btn sec sm';
    }
  }
  if (document.getElementById('leadsTableWrap')) {
    var saved = 'table';
    try { saved = localStorage.getItem('lf.leadView') || 'table'; } catch (e) {}
    setLeadView(saved);
  }

  // ---- Slide-out Lead Audit & Quick-Action Drawer ----
  var drawer = document.getElementById('lfLeadDrawer');
  var backdrop = document.getElementById('lfDrawerBackdrop');
  var activeDrawerData = null;

  function closeDrawer() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function clearEl(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }

  function openLeadDrawer(leadId) {
    if (!drawer || !backdrop) return;
    drawer.classList.add('open');
    backdrop.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    var loading = document.getElementById('lfDrawerLoading');
    var content = document.getElementById('lfDrawerContent');
    if (loading) loading.classList.remove('is-hidden');
    if (content) content.classList.add('is-hidden');

    var c = csrfInfo();
    drawer.querySelectorAll('.lf-csrf').forEach(function (inp) { inp.value = c.token; });

    fetch('/leads/' + encodeURIComponent(leadId) + '/drawer.json', { headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        activeDrawerData = d;
        document.getElementById('lfDrawerTitle').textContent = d.name || 'Lead';
        var sc = document.getElementById('lfDrawerScore');
        sc.textContent = d.score ?? 0;
        sc.className = 'score ' + (d.score >= 70 ? 'hot' : d.score >= 40 ? 'warm' : '');
        var pill = document.getElementById('lfDrawerStatusPill');
        pill.textContent = d.status || 'NEW';
        pill.className = 'pill ' + (d.status || 'NEW');
        var subParts = [d.contactName, d.email, d.city || d.region, d.source].filter(Boolean);
        document.getElementById('lfDrawerSub').textContent = subParts.join(' · ') || 'No contact details';

        document.getElementById('lfDrawerStatusForm').action = '/leads/' + d.id + '/status';
        document.getElementById('lfDrawerStatusSelect').value = d.status || 'NEW';
        document.getElementById('lfDrawerAuditForm').action = '/leads/' + d.id + '/audit';
        document.getElementById('lfDrawerEnrichForm').action = '/leads/' + d.id + '/enrich';
        document.getElementById('lfDrawerEnrichBtn').disabled = !d.canEnrich;
        var wonForm = document.getElementById('lfDrawerWonForm');
        if (wonForm) wonForm.action = '/leads/' + d.id + '/status';
        document.getElementById('lfDrawerEmailForm').action = '/leads/' + d.id + '/email';
        document.getElementById('lfDrawerFullLink').href = '/leads/' + d.id;

        var wa = document.getElementById('lfDrawerWaLink');
        if (d.whatsappUrl) { wa.href = d.whatsappUrl; wa.classList.remove('is-hidden'); }
        else { wa.classList.add('is-hidden'); }

        var auditScore = document.getElementById('lfDrawerAuditScore');
        var findingsEl = document.getElementById('lfDrawerAuditFindings');
        clearEl(findingsEl);
        if (d.latestAudit) {
          auditScore.textContent = d.latestAudit.score + '/100';
          auditScore.className = 'pill ' + (d.latestAudit.score >= 75 ? 'OK' : d.latestAudit.score >= 50 ? 'WARM' : 'ERROR');
          var findings = d.latestAudit.findings || [];
          if (!findings.length) {
            findingsEl.textContent = 'No findings recorded.';
          } else {
            findings.forEach(function (f) {
              var box = document.createElement('div');
              box.className = 'lf-finding';
              var top = document.createElement('div');
              var badge = document.createElement('span');
              badge.className = 'sev-' + (f.severity || 'INFO');
              badge.style.fontWeight = '700';
              badge.textContent = '[' + (f.severity || 'INFO') + '] ';
              var title = document.createElement('strong');
              title.textContent = f.title || '';
              top.appendChild(badge);
              top.appendChild(title);
              var det = document.createElement('div');
              det.className = 'muted';
              det.textContent = f.detail || '';
              box.appendChild(top);
              box.appendChild(det);
              findingsEl.appendChild(box);
            });
          }
        } else {
          auditScore.textContent = 'No audit';
          auditScore.className = 'pill';
          findingsEl.textContent = 'Run an audit to inspect HTTPS, viewport, headers, and generate a tailored pitch.';
        }

        var tplSel = document.getElementById('lfDrawerTplSelect');
        clearEl(tplSel);
        var opt0 = document.createElement('option');
        opt0.value = '';
        opt0.textContent = 'Choose a template…';
        tplSel.appendChild(opt0);
        (d.templates || []).forEach(function (t, idx) {
          var opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = t.name;
          tplSel.appendChild(opt);
        });
        if (d.latestAudit && d.latestAudit.pitch) {
          document.getElementById('lfDrawerEmailSubject').value = 'Quick website review for ' + d.name;
          document.getElementById('lfDrawerEmailBody').value = 'Hi ' + (d.contactName ? d.contactName.split(/\s+/)[0] : 'there') + ',\n\n' + d.latestAudit.pitch;
        } else if (d.templates && d.templates.length) {
          document.getElementById('lfDrawerEmailSubject').value = d.templates[0].subject;
          document.getElementById('lfDrawerEmailBody').value = d.templates[0].body;
        }
        document.getElementById('lfDrawerConsentHint').textContent = d.optedOut ? 'Opted out' : ('Consent: ' + (d.consentStatus || 'UNKNOWN'));

        var tl = document.getElementById('lfDrawerTimeline');
        clearEl(tl);
        var acts = d.activities || [];
        if (!acts.length) {
          tl.textContent = 'No recent activity.';
        } else {
          acts.forEach(function (a) {
            var row = document.createElement('div');
            row.style.marginBottom = '6px';
            var b = document.createElement('span');
            b.className = 'pill';
            b.style.marginRight = '6px';
            b.textContent = a.type;
            var txt = document.createElement('span');
            txt.textContent = a.text;
            row.appendChild(b);
            row.appendChild(txt);
            tl.appendChild(row);
          });
        }

        if (loading) loading.classList.add('is-hidden');
        if (content) content.classList.remove('is-hidden');
      })
      .catch(function (err) {
        if (loading) loading.textContent = 'Could not load lead drawer: ' + err.message;
      });
  }

  var tplSelect = document.getElementById('lfDrawerTplSelect');
  if (tplSelect) {
    tplSelect.addEventListener('change', function () {
      if (!activeDrawerData || !activeDrawerData.templates) return;
      var idx = parseInt(tplSelect.value, 10);
      if (!isNaN(idx) && activeDrawerData.templates[idx]) {
        document.getElementById('lfDrawerEmailSubject').value = activeDrawerData.templates[idx].subject;
        document.getElementById('lfDrawerEmailBody').value = activeDrawerData.templates[idx].body;
      }
    });
  }

  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  var closeBtn = document.getElementById('lfDrawerClose');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  // ---- Email & Business Card Live Preview ----
  var livePreviewFrame = document.getElementById('lfLivePreview');
  var previewTimer = null;

  function refreshEmailPreview() {
    if (!livePreviewFrame) return;
    var subjEl = document.getElementById('lfEmailSubject');
    var bodyEl = document.getElementById('lfEmailBody');
    if (!subjEl || !bodyEl) return;
    var c = csrfInfo();
    var params = new URLSearchParams();
    params.set('subject', subjEl.value);
    params.set('body', bodyEl.value);
    params.set('includeCard', document.getElementById('optIncludeCard')?.checked ? 'true' : 'false');
    params.set('includeAudit', document.getElementById('optIncludeAudit')?.checked ? 'true' : 'false');
    params.set('includeWhatsapp', document.getElementById('optIncludeWhatsapp')?.checked ? 'true' : 'false');
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
    if (c.token && c.header) headers[c.header] = c.token;
    fetch('/email/preview-render', { method: 'POST', headers: headers, body: params.toString() })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res && res.html) livePreviewFrame.srcdoc = res.html; })
      .catch(function () {});
  }

  if (livePreviewFrame) {
    refreshEmailPreview();
    ['lfEmailSubject', 'lfEmailBody'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () {
        clearTimeout(previewTimer);
        previewTimer = setTimeout(refreshEmailPreview, 250);
      });
    });
  }

  // ---- Click Event Delegation ----
  document.addEventListener('click', function (e) {
    var toggleBtn = e.target.closest && e.target.closest('[data-toggle-panel]');
    if (toggleBtn) {
      var target = document.getElementById(toggleBtn.getAttribute('data-toggle-panel'));
      if (target) target.classList.toggle('is-hidden');
      return;
    }
    var viewBtn = e.target.closest && e.target.closest('[data-lead-view]');
    if (viewBtn) {
      setLeadView(viewBtn.getAttribute('data-lead-view'));
      return;
    }
    var drawerBtn = e.target.closest && e.target.closest('[data-lead-drawer]');
    if (drawerBtn) {
      openLeadDrawer(drawerBtn.getAttribute('data-lead-drawer'));
      return;
    }
    var tokenBtn = e.target.closest && e.target.closest('[data-insert-token]');
    if (tokenBtn) {
      var tok = tokenBtn.getAttribute('data-insert-token');
      if (navigator.clipboard) navigator.clipboard.writeText(tok).catch(function () {});
      var bodyEl = document.getElementById('lfEmailBody');
      if (bodyEl) {
        var pos = bodyEl.selectionStart || bodyEl.value.length;
        bodyEl.value = bodyEl.value.slice(0, pos) + tok + bodyEl.value.slice(bodyEl.selectionEnd || pos);
        refreshEmailPreview();
      }
      showToast('Inserted ' + tok);
      return;
    }
    var loadTplBtn = e.target.closest && e.target.closest('[data-preview-template]');
    if (loadTplBtn) {
      var form = loadTplBtn.closest('form');
      if (form) {
        var s = form.querySelector('input[name="subject"]');
        var b = form.querySelector('textarea[name="body"]');
        if (s && document.getElementById('lfEmailSubject')) document.getElementById('lfEmailSubject').value = s.value;
        if (b && document.getElementById('lfEmailBody')) document.getElementById('lfEmailBody').value = b.value;
        refreshEmailPreview();
      }
      showToast('Loaded into live preview');
      return;
    }
    var modeBtn = e.target.closest && e.target.closest('[data-preview-mode]');
    if (modeBtn && livePreviewFrame) {
      var mode = modeBtn.getAttribute('data-preview-mode');
      livePreviewFrame.classList.toggle('mobile', mode === 'mobile');
      document.querySelectorAll('[data-preview-mode]').forEach(function (btn) {
        btn.className = btn === modeBtn ? 'btn sm' : 'btn sec sm';
      });
    }
  });

  var refreshBtn = document.getElementById('lfRefreshPreviewBtn');
  if (refreshBtn) refreshBtn.addEventListener('click', refreshEmailPreview);
})();

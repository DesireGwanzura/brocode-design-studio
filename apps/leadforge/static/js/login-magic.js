(function () {
  var form = document.getElementById('lfMagicForm');
  if (!form) return;
  var emailStep = document.getElementById('lfMagicEmailStep');
  var codeStep = document.getElementById('lfMagicCodeStep');
  var emailInput = document.getElementById('lfMagicEmail');
  var codeInput = document.getElementById('lfMagicCode');
  var codeHint = document.getElementById('lfMagicHint');
  var statusBox = document.getElementById('lfMagicStatus');
  var startBtn = document.getElementById('lfMagicStartBtn');
  var verifyBtn = document.getElementById('lfMagicVerifyBtn');
  var backBtn = document.getElementById('lfMagicBackBtn');
  var step = 'email';

  function showStatus(msg, ok) {
    statusBox.textContent = msg;
    statusBox.className = 'bci-auth-alert ' + (ok ? 'bci-auth-alert-ok' : 'bci-auth-alert-err');
  }

  backBtn.addEventListener('click', function () {
    step = 'email';
    codeStep.classList.add('is-hidden');
    emailStep.classList.remove('is-hidden');
    codeInput.value = '';
    codeInput.required = false;
    statusBox.className = 'bci-auth-alert is-hidden';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.className = 'bci-auth-alert is-hidden';
    var email = emailInput.value.trim().toLowerCase();
    if (step === 'email') {
      startBtn.disabled = true;
      fetch('/auth/workos/magic/start', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) { showStatus(res.d.error || 'Could not send one-time code.', false); return; }
          step = 'verify';
          emailStep.classList.add('is-hidden');
          codeStep.classList.remove('is-hidden');
          codeInput.required = true;
          codeHint.textContent = 'Enter the 6-digit code sent to ' + email + '.';
          showStatus(res.d.message || 'We sent a 6-digit code to your email.', true);
          codeInput.focus();
        })
        .catch(function () { showStatus('Network error sending one-time code.', false); })
        .finally(function () { startBtn.disabled = false; });
    } else {
      var code = codeInput.value.trim();
      verifyBtn.disabled = true;
      fetch('/auth/workos/magic/verify', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, code: code }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) { showStatus(res.d.error || 'Invalid or expired one-time code.', false); return; }
          window.location.href = res.d.redirectUrl || '/';
        })
        .catch(function () { showStatus('Network error verifying code.', false); })
        .finally(function () { verifyBtn.disabled = false; });
    }
  });
})();

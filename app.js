let current = 'home';
const trail = [];
let selectedId = null;
let busy = false;

function updateNav() {
  document.querySelectorAll('#nav button').forEach(function (b) {
    const screens = b.dataset.screens.split(' ');
    b.classList.toggle('active', screens.includes(current));
  });
}

function show(id, isBack) {
  if (!isBack) {
    trail.push(current);
  }
  document.querySelectorAll('.screen').forEach(function (s) {
    s.classList.remove('active');
  });
  document.getElementById(id).classList.add('active');
  current = id;
  document.getElementById('screens').scrollTop = 0;
  updateNav();
}

function goHome() {
  trail.length = 0;
  show('home', true);
}

function navTo(id) {
  trail.length = 0;
  if (id !== 'home') {
    trail.push('home');
  }
  show(id, true);
}

function findTransfer(id) {
  return transfers.find(function (t) { return t.id === id; });
}

function findAccount(id) {
  return accounts.find(function (a) { return a.id === id; });
}

function findTwin(t) {
  return transfers.find(function (o) {
    return o.id !== t.id && o.to === t.to && o.amount === t.amount && o.status === 'pending';
  });
}

const statusInfo = {
  pending: {
    label: 'Pending',
    hint: 'You can still cancel.',
    detail: function (t) {
      return t.to + ' has not accepted this transfer yet. You can still cancel it, and the money will go back to your account.';
    }
  },
  deposited: {
    label: 'Deposited automatically',
    hint: 'This cannot be cancelled.',
    detail: function (t) {
      return 'The money is already in ' + t.to + "'s account. Because of Autodeposit, this transfer cannot be cancelled.";
    }
  },
  cancelled: {
    label: 'Cancelled',
    hint: 'Money returned to your account.',
    detail: function (t) {
      return 'You cancelled this transfer. $' + t.amount.toFixed(2) + ' was returned to your account on ' + t.cancelledAt + '.';
    }
  }
};

function suggestedMessage(t) {
  const firstName = t.to.split(' ')[0];
  return 'Hi ' + firstName + ', I sent you $' + t.amount.toFixed(2) +
    ' by Interac e-Transfer on ' + t.sentAt + ' (reference ' + t.ref +
    ') by mistake. Could you please send it back to me? Thank you.';
}

function renderHome() {
  const accountBox = document.getElementById('account-list');
  accountBox.innerHTML = accounts.map(function (a) {
    return `<div class="card">
      <strong>${a.name}</strong> •••• ${a.last4}
      <div>$${a.balance.toFixed(2)}</div>
    </div>`;
  }).join('');

  const recentBox = document.getElementById('recent-list');
  recentBox.innerHTML = transfers.slice(0, 4).map(function (t) {
    return `<div class="card" data-transfer="${t.id}">
      <strong>${t.to}</strong> — $${t.amount}
      <span class="chip ${t.status}">${statusInfo[t.status].label}</span>
      <div class="muted">${t.sentAt}</div>
    </div>`;
  }).join('');
}

function renderHistory() {
  const box = document.getElementById('history-list');
  box.innerHTML = transfers.map(function (t) {
    const dup = t.status === 'pending' && findTwin(t)
      ? ' <span class="chip inline duplicate">Possible duplicate</span>'
      : '';
    return `<div class="card" data-transfer="${t.id}">
      <strong>${t.to}</strong> — $${t.amount}
      <div class="muted">${t.sentAt} · Ref ${t.ref}</div>
      <div><span class="chip inline ${t.status}">${statusInfo[t.status].label}</span>${dup}
      <span class="muted">${statusInfo[t.status].hint}</span></div>
    </div>`;
  }).join('');
}

function renderAll() {
  renderHome();
  renderHistory();
}

function renderDetails() {
  const t = findTransfer(selectedId);
  const info = statusInfo[t.status];
  const twin = t.status === 'pending' ? findTwin(t) : null;

  let html = `<div class="card">
      <strong>${t.to}</strong> — $${t.amount.toFixed(2)}
      <div class="muted">${t.sentAt}</div>
      <div class="muted">Reference: ${t.ref}</div>
      <div><span class="chip inline ${t.status}">${info.label}</span></div>
    </div>`;

  if (twin) {
    html += `<div class="notice" data-transfer="${twin.id}">
      <strong>Possible duplicate</strong>
      <div>You also sent $${twin.amount.toFixed(2)} to ${twin.to} at ${twin.sentAt} (ref ${twin.ref}).</div>
      <div class="muted">Tap to view that transfer ›</div>
    </div>`;
  }

  html += `<p>${info.detail(t)}</p>`;

  if (t.status === 'pending') {
    html += `<button class="menu-btn danger" data-go="cancel-confirm">Cancel Transfer</button>`;
  }
  if (t.status === 'deposited') {
    html += `<button class="menu-btn primary" data-go="next-steps">What can I do?</button>`;
  }
  html += `<button class="menu-btn back" data-back>Back</button>`;
  document.getElementById('details-box').innerHTML = html;
}

function renderConfirm() {
  const t = findTransfer(selectedId);
  const acct = findAccount(t.from);
  const twin = findTwin(t);

  let notice = '';
  if (twin) {
    notice = `<div class="notice">
      <strong>Check this is the right one.</strong>
      You sent two transfers of $${t.amount.toFixed(2)} to ${t.to}.
      You are cancelling the one sent at <strong>${t.sentAt}</strong> (ref <strong>${t.ref}</strong>).
      The other one, sent at ${twin.sentAt} (ref ${twin.ref}), will stay as it is.
    </div>`;
  }

  document.getElementById('confirm-box').innerHTML = `
    <div class="card">
      <strong>${t.to}</strong> — $${t.amount.toFixed(2)}
      <div class="muted">${t.sentAt}</div>
      <div class="muted">Reference: ${t.ref}</div>
    </div>
    ${notice}
    <p><strong>If you cancel:</strong></p>
    <ul>
      <li>$${t.amount.toFixed(2)} will be returned to ${acct.name} •••• ${acct.last4}.</li>
      <li>${t.to} will not receive the money.</li>
    </ul>
    <p class="muted">This cannot be undone. You can send a new transfer afterwards.</p>
    <button class="menu-btn danger" data-action="cancel-now">Cancel Now</button>
    <button class="menu-btn back" data-back>Don't Cancel</button>`;
}

function renderReturned() {
  const t = findTransfer(selectedId);
  const acct = findAccount(t.from);
  const twin = findTwin(t);
  const twinNote = twin
    ? `<p class="muted">Your other transfer to ${twin.to} (${twin.sentAt}, ref ${twin.ref}) is still pending. It was not changed.</p>`
    : '';

  document.getElementById('returned-box').innerHTML = `
    <div class="success">✓</div>
    <h1 class="center">Money returned</h1>
    <div class="card">
      <strong>$${t.amount.toFixed(2)}</strong> was returned to ${acct.name} •••• ${acct.last4}.
      <div class="muted">${t.cancelledAt}</div>
      <div class="muted">Transfer to ${t.to} cancelled. Reference: ${t.ref}</div>
    </div>
    ${twinNote}
    <button class="menu-btn primary" data-action="done">Done</button>`;
}

function renderError() {
  const t = findTransfer(selectedId);
  document.getElementById('error-box').innerHTML = `
    <div class="notice error">
      <strong>This transfer could not be cancelled.</strong>
      <div>${t.to} accepted it just now, so the money is already in their account. Your money has not been returned.</div>
    </div>
    <div class="card">
      <strong>${t.to}</strong> — $${t.amount.toFixed(2)}
      <div class="muted">${t.sentAt}</div>
      <div class="muted">Reference: ${t.ref}</div>
    </div>
    <p class="muted">Nothing else on your account was changed.</p>
    <button class="menu-btn primary" data-go="next-steps">What can I do?</button>
    <button class="menu-btn back" data-action="done">Done</button>`;
}

function renderNextSteps() {
  const t = findTransfer(selectedId);
  document.getElementById('next-steps-box').innerHTML = `
    <p>The money is in ${t.to}'s account, so you cannot cancel this transfer. Here is what you can do.</p>

    <div class="card">
      <strong>Ask ${t.to.split(' ')[0]} to send it back</strong>
      <div class="tag">Optional: suggested message</div>
      <div class="message-box">${suggestedMessage(t)}</div>
      <button class="menu-btn" data-action="copy-message">Copy message (not sent)</button>
      <div class="muted">Nothing is sent automatically. You choose whether to contact ${t.to.split(' ')[0]}.</div>
    </div>

    <div class="card">
      <strong>Talk to support</strong>
      <div class="muted">Support can explain your options. It cannot promise a refund.</div>
      <button class="menu-btn" data-go="support">Contact support</button>
    </div>

    <button class="menu-btn primary" data-action="done">Done</button>
    <button class="menu-btn back" data-back>Back</button>`;
}

function renderSupport() {
  const t = findTransfer(selectedId);
  document.getElementById('support-box').innerHTML = `
    <div class="card">
      <strong>What support can do</strong>
      <ul>
        <li>Review the details of this transfer.</li>
        <li>Explain what options are available to you.</li>
      </ul>
      <strong>What support cannot do</strong>
      <ul>
        <li>Cancel a transfer that has already been deposited.</li>
        <li>Promise that the money will be returned.</li>
      </ul>
    </div>
    <div class="card">
      <strong>Before you call, have this ready</strong>
      <ul>
        <li>Reference: ${t.ref}</li>
        <li>Amount: $${t.amount.toFixed(2)}</li>
        <li>Recipient: ${t.to}</li>
        <li>Sent: ${t.sentAt}</li>
      </ul>
      <div class="muted">Phone: 1-800-555-0100 (sample number for this prototype)</div>
    </div>
    <button class="menu-btn back" data-back>Back</button>`;
}

function renderSelected() {
  renderDetails();
  renderConfirm();
  renderNextSteps();
  renderSupport();
}

function openTransfer(id) {
  const alreadyOnDetails = current === 'details';
  selectedId = id;
  renderSelected();
  show('details', alreadyOnDetails);
}

function cancelNow(btn) {
  busy = true;
  btn.disabled = true;
  btn.textContent = 'Cancelling…';
  setTimeout(function () {
    busy = false;
    const t = findTransfer(selectedId);

    if (t.status !== 'pending') {
      renderSelected();
      show('details');
      return;
    }

    if (t.raceFail) {
      t.status = 'deposited';
      renderAll();
      renderSelected();
      renderError();
      show('cancel-error');
      return;
    }

    t.status = 'cancelled';
    t.cancelledAt = APP_NOW;
    findAccount(t.from).balance += t.amount;
    renderAll();
    renderReturned();
    show('money-returned');
  }, 1200);
}

let toastTimer = null;
function showToast(text) {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove('show');
  }, 2500);
}

function fallbackCopy(text) {
  return new Promise(function (resolve, reject) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (ok) {
      resolve();
    } else {
      reject();
    }
  });
}

function copyText(text) {
  const first = navigator.clipboard && navigator.clipboard.writeText
    ? navigator.clipboard.writeText(text)
    : Promise.reject();
  return first.catch(function () {
    return fallbackCopy(text);
  });
}

function copyMessage() {
  const t = findTransfer(selectedId);
  copyText(suggestedMessage(t)).then(function () {
    showToast('Message copied. It has not been sent.');
  }).catch(function () {
    showToast('Could not copy. Select the message text and copy it.');
  });
}

document.addEventListener('click', function (event) {
  if (busy) {
    return;
  }
  const resetLink = event.target.closest('#reset');
  if (resetLink) {
    event.preventDefault();
    location.reload();
    return;
  }

  const navBtn = event.target.closest('[data-nav]');
  if (navBtn) {
    navTo(navBtn.dataset.nav);
    return;
  }

  const actionBtn = event.target.closest('[data-action]');
  if (actionBtn) {
    const action = actionBtn.dataset.action;
    if (action === 'cancel-now') {
      cancelNow(actionBtn);
    }
    if (action === 'done') {
      goHome();
    }
    if (action === 'copy-message') {
      copyMessage();
    }
    return;
  }

  const card = event.target.closest('[data-transfer]');
  if (card) {
    openTransfer(card.dataset.transfer);
    return;
  }

  const goBtn = event.target.closest('[data-go]');
  if (goBtn) {
    show(goBtn.dataset.go);
    return;
  }

  const backBtn = event.target.closest('[data-back]');
  if (backBtn) {
    const previous = trail.pop();
    if (previous) {
      show(previous, true);
    }
  }
});

renderAll();
updateNav();
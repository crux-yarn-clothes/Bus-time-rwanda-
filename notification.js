// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
  const unreadEl = document.querySelector('.header-actions .unread');
  const headerBtns = document.querySelectorAll('.header-actions .btn');
  const markAllBtn = headerBtns[0];
  const clearAllBtn = headerBtns[1];
  const notificationsList = document.querySelector('.notifications-list');
  const notices = Array.from(document.querySelectorAll('.notifications-list .notice'));
  const settingCheckboxes = Array.from(document.querySelectorAll('.settings-list .setting input[type="checkbox"]'));

  // Initialize: set last two notices as read so initial unread count becomes 2
  if (notices.length >= 2) {
    notices.forEach((n, i) => {
      if (i >= 2) n.classList.add('read');
    });
  }

  function updateUnread() {
    const currentNotices = Array.from(document.querySelectorAll('.notifications-list .notice'));
    const unreadCount = currentNotices.filter(n => !n.classList.contains('read')).length;
    unreadEl.textContent = `${unreadCount} unread`;
    // visually update unread badge (aria)
    unreadEl.setAttribute('data-unread', String(unreadCount));
    return unreadCount;
  }

  // Toggle read state on notice click (ignore clicks on close button)
  function attachNoticeHandlers(n) {
    const closeBtn = n.querySelector('.close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        n.remove();
        updateUnread();
      });
    }

    n.addEventListener('click', (e) => {
      if (e.target.closest('.close')) return;
      n.classList.toggle('read');
      // quick visual feedback
      n.style.transition = 'background .18s';
      n.style.background = n.classList.contains('read') ? '#f8fafc' : '#fffef6';
      setTimeout(() => n.style.background = '', 300);
      updateUnread();
    });
  }

  notices.forEach(attachNoticeHandlers);
  updateUnread();

  // Mark all as read
  if (markAllBtn) {
    markAllBtn.addEventListener('click', () => {
      const current = Array.from(document.querySelectorAll('.notifications-list .notice'));
      current.forEach(n => n.classList.add('read'));
      updateUnread();
      alert('All notifications marked as read.');
    });
  }

  // Clear all
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      const current = Array.from(document.querySelectorAll('.notifications-list .notice'));
      if (current.length === 0) {
        alert('There are no notifications to clear.');
        return;
      }
      if (!confirm('Clear all notifications? This cannot be undone.')) return;
      current.forEach(n => n.remove());
      updateUnread();
      alert('All notifications cleared.');
    });
  }

  // Settings toggles: show alert with setting name and new state
  settingCheckboxes.forEach(cb => {
    cb.addEventListener('change', function () {
      const settingRoot = this.closest('.setting');
      const nameEl = settingRoot ? settingRoot.querySelector('.setting-text strong') : null;
      const name = nameEl ? nameEl.textContent.trim() : 'Notification setting';
      const state = this.checked ? 'enabled' : 'disabled';
      // show an immediate alert as requested
      alert(`${name} ${state}.`);
    });
  });

  // Optional: keyboard accessibility for dismiss buttons (Enter/Space)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const focused = document.activeElement;
    if (focused && focused.classList.contains('close')) {
      focused.click();
      e.preventDefault();
    }
  });

  // small visual toast helper (non-blocking) used internally
  function toast(msg, ms = 1800) {
    const t = document.createElement('div');
    t.className = 'notif-toast';
    t.textContent = msg;
    Object.assign(t.style, {
      position: 'fixed', right: '18px', top: '18px',
      background: '#111827', color: '#fff', padding: '8px 12px',
      borderRadius: '8px', zIndex: 9999, opacity: 0, transition: 'opacity .2s'
    });
    document.body.appendChild(t);
    requestAnimationFrame(() => t.style.opacity = '1');
    setTimeout(() => { t.style.opacity = '0'; setTimeout(()=>t.remove(),200); }, ms);
  }

  // replace blocking alerts with a toast in some cases to improve UX
  // (still use alerts for settings / clear confirmation per request)
  // Example: clicking unread badge shows a quick toast
  unreadEl.addEventListener('click', () => {
    const count = updateUnread();
    toast(`${count} unread notification(s)`);
  });
});
// ...existing code...
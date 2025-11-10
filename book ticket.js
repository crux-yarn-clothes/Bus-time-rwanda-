// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEYS = ['selectedRoute', 'lastBooking', 'selectedBus']; // try multiple keys
  const noBusCard = document.querySelector('.no-bus-card');

  function readSelection() {
    for (const key of STORAGE_KEYS) {
      try {
        const raw = sessionStorage.getItem(key) || localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        // support simple string payloads (route id)
        if (typeof parsed === 'string') return { raw: parsed };
        return parsed;
      } catch (e) {
        // ignore parse errors
      }
    }
    return null;
  }

  function createToast(msg, type = 'info', ms = 2200) {
    const t = document.createElement('div');
    t.className = `bt-toast bt-${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(()=>t.remove(), 300); }, ms);
  }

  function makeSelectedCard(data) {
    const sec = document.createElement('section');
    sec.className = 'selected-bus-card';
    const route = data.route || `${data.from || data.origin || 'Kigali'} → ${data.to || data.destination || 'Musanze'}`;
    const bus = data.busNumber || data.bus || data.bus_no || 'HE-002';
    const departure = data.time || data.departure || data.depart || '09:00';
    const price = data.price || data.total || data.fare || '3,000 RWF';
    const seats = (data.seats !== undefined) ? data.seats : (data.selectedSeats || 1);

    sec.innerHTML = `
      <div class="sel-inner">
        <div class="sel-left">
          <h3>Selected route</h3>
          <p class="sel-route">${route}</p>
          <p class="sel-sub">Bus: <strong>${bus}</strong> · Departure: <strong>${departure}</strong></p>
        </div>
        <div class="sel-right">
          <p class="sel-price">Price: <strong>${price}</strong></p>
          <p class="sel-seats">Seats: <strong>${seats}</strong></p>
          <div class="sel-actions">
            <button class="btn-continue">Continue to Booking</button>
            <button class="btn-clear-select">Clear selection</button>
          </div>
        </div>
      </div>
    `;
    return sec;
  }

  const selection = readSelection();

  if (selection && noBusCard) {
    // replace the "No bus selected" card with details + actions
    const card = makeSelectedCard(selection);
    noBusCard.replaceWith(card);

    // Continue button: store a canonical key so booknow.html can read it, then navigate
    card.querySelector('.btn-continue').addEventListener('click', (e) => {
      // create a normalized payload for booking page
      const payload = {
        route: selection.route || `${selection.from || selection.origin || 'Kigali'} → ${selection.to || selection.destination || 'Musanze'}`,
        busNumber: selection.busNumber || selection.bus || 'HE-002',
        departure: selection.time || selection.departure || '09:00',
        seats: selection.seats || 1,
        price: selection.price || selection.fare || '3,000 RWF',
        sourceKey: findStorageKey()
      };
      try { sessionStorage.setItem('selectedRoute', JSON.stringify(payload)); } catch {}
      createToast('Selection saved — continuing to booking', 'success', 1200);
      // small delay for toast then navigate
      setTimeout(() => { window.location.href = 'booknow.html'; }, 600);
    });

    // Clear selection
    card.querySelector('.btn-clear-select').addEventListener('click', () => {
      for (const k of STORAGE_KEYS) {
        try { sessionStorage.removeItem(k); localStorage.removeItem(k); } catch {}
      }
      createToast('Selection cleared', 'info', 1000);
      setTimeout(() => location.reload(), 350);
    });

    // allow copy of route by clicking
    const routeEl = card.querySelector('.sel-route');
    if (routeEl) {
      routeEl.style.cursor = 'pointer';
      routeEl.title = 'Click to copy route';
      routeEl.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(routeEl.textContent.trim());
          createToast('Route copied to clipboard', 'success', 1200);
        } catch {
          createToast('Unable to copy', 'error', 1200);
        }
      });
      routeEl.tabIndex = 0;
      routeEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); routeEl.click(); }
      });
    }
  }

  function findStorageKey() {
    for (const k of STORAGE_KEYS) {
      if (sessionStorage.getItem(k) || localStorage.getItem(k)) return k;
    }
    return null;
  }

  // Minimal styles for injected UI
  const style = document.createElement('style');
  style.textContent = `
    .selected-bus-card { border:1px solid #e6eef6; background:#fff; border-radius:10px; padding:18px; display:flex; align-items:center; justify-content:space-between; margin:14px 0; box-shadow:0 6px 18px rgba(2,6,23,0.04); font-family:Inter,system-ui,Arial; }
    .selected-bus-card .sel-left { max-width:66%; }
    .selected-bus-card .sel-route { font-weight:700; margin:6px 0; font-size:16px; }
    .selected-bus-card .sel-sub { color:#6b7280; margin:0; font-size:13px; }
    .selected-bus-card .sel-right { text-align:right; }
    .selected-bus-card .sel-actions { display:flex; gap:8px; justify-content:flex-end; margin-top:8px; }
    .selected-bus-card button { padding:8px 12px; border-radius:8px; border:1px solid rgba(2,6,23,0.06); background:#fff; cursor:pointer; font-weight:600; }
    .selected-bus-card .btn-continue { background:#0b1220; color:#fff; border:none; box-shadow:0 8px 18px rgba(2,6,23,0.08); }
    .bt-toast { position:fixed; right:18px; top:18px; background:#111827; color:#fff; padding:10px 14px; border-radius:8px; transform:translateX(120%); opacity:0; transition:all .28s ease; z-index:12000; font-family:Inter,system-ui; font-size:13px; }
    .bt-toast.show { transform:translateX(0); opacity:1; }
    .bt-toast.bt-success { background:#0b6623; }
    .bt-toast.bt-error { background:#8b1e1e; }
  `;
  document.head.appendChild(style);
});
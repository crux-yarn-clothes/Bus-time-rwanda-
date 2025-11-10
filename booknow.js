// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.passenger-form');
  const fullName = document.getElementById('fullName');
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');
  const seatsInput = document.getElementById('seats');

  const seatsAvailableEl = document.querySelector('.seats-available');
  const summaryCard = document.querySelector('.summary-card');
  const summarySeats = summaryCard.querySelector('.summary-item:nth-child(2) strong');
  const summaryTotal = summaryCard.querySelector('.summary-total strong');
  const pricePerSeatText = summaryCard.querySelector('.summary-item:nth-child(1) strong').textContent;
  const btnPay = document.querySelector('.btn-paypal');

  // parse numeric price from "3,000 RWF"
  const pricePerSeat = parseInt(pricePerSeatText.replace(/[^0-9]/g, ''), 10) || 0;
  const MAX_SEATS = parseInt(seatsInput.max, 10) || 45;

  // toast helper
  function toast(msg, type = 'info', ms = 3000) {
    const t = document.createElement('div');
    t.className = `bn-toast bn-${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(()=>t.remove(),300); }, ms);
  }

  // update summary when seats change
  function updateSummary() {
    let seats = parseInt(seatsInput.value, 10) || 1;
    if (seats < parseInt(seatsInput.min || 1, 10)) seats = 1;
    if (seats > MAX_SEATS) seats = MAX_SEATS;
    summarySeats.textContent = seats;
    const total = seats * pricePerSeat;
    summaryTotal.textContent = total.toLocaleString() + ' RWF';
    seatsAvailableEl.textContent = `${MAX_SEATS} seats available`;
  }

  // basic validation
  function validate() {
    const errors = [];
    if (!fullName.value.trim()) errors.push('Full name is required');
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) errors.push('Valid email is required');
    const seats = parseInt(seatsInput.value, 10) || 0;
    if (seats < 1 || seats > MAX_SEATS) errors.push(`Choose between 1 and ${MAX_SEATS} seats`);
    return errors;
  }

  // collect booking details and persist
  function persistBooking(seats) {
    const booking = {
      bookingId: 'b' + Date.now().toString(),
      route: `${document.querySelector('.route-card .place strong').textContent || 'Kigali'} → ${[...document.querySelectorAll('.route-card .place strong')][1]?.textContent || 'Musanze'}`,
      busNumber: document.querySelector('.info-item .detail strong')?.textContent || 'HE-002',
      departure: document.querySelector('.info-item .detail strong')?.textContent || '09:00',
      seats: seats,
      total: (seats * pricePerSeat).toLocaleString() + ' RWF',
      timestamp: new Date().toISOString()
    };
    try {
      localStorage.setItem('lastBooking', JSON.stringify(booking));
    } catch (e) {
      // ignore storage errors
    }
    return booking;
  }

  // intercept Pay button (button sits inside an <a>, so listen on button)
  btnPay.addEventListener('click', (e) => {
    e.preventDefault();
    const errors = validate();
    if (errors.length) {
      toast(errors[0], 'error', 4000);
      return;
    }

    // simulate payment flow
    btnPay.disabled = true;
    const origText = btnPay.textContent;
    btnPay.textContent = 'Processing...';

    const seats = parseInt(seatsInput.value, 10) || 1;

    setTimeout(() => {
      const booking = persistBooking(seats);
      toast('Payment successful — redirecting', 'success', 1400);
      // small delay so user sees toast, then navigate to confirmation page
      setTimeout(() => {
        window.location.href = 'confirmation.html';
      }, 600);
    }, 900);
  });

  // live update summary when user changes seats
  seatsInput.addEventListener('input', updateSummary);
  seatsInput.addEventListener('change', updateSummary);
  updateSummary();

  // simple client-side autosave of form data so user doesn't lose it
  const FORM_KEY = 'bn_passenger_form';
  function saveForm() {
    const data = {
      fullName: fullName.value,
      email: email.value,
      phone: phone.value,
      seats: seatsInput.value
    };
    try { sessionStorage.setItem(FORM_KEY, JSON.stringify(data)); } catch {}
  }
  function restoreForm() {
    try {
      const raw = sessionStorage.getItem(FORM_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      fullName.value = data.fullName || '';
      email.value = data.email || '';
      phone.value = data.phone || '';
      seatsInput.value = data.seats || seatsInput.value;
      updateSummary();
    } catch {}
  }
  [fullName, email, phone, seatsInput].forEach(el => el.addEventListener('input', saveForm));
  restoreForm();

  // keyboard: Enter on form should trigger Pay button
  form.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      btnPay.click();
    }
  });

  // inject minimal styles for toast
  const style = document.createElement('style');
  style.textContent = `
    .bn-toast{ position:fixed; right:18px; top:18px; background:#111827; color:#fff; padding:10px 14px; border-radius:8px; transform:translateX(120%); opacity:0; transition:all .28s ease; z-index:1200; font-family:Inter, system-ui, -apple-system, "Segoe UI", Roboto; font-size:13px; }
    .bn-toast.show{ transform:translateX(0); opacity:1; }
    .bn-toast.bn-success{ background:#0b6623; }
    .bn-toast.bn-error{ background:#8b1e1e; }
  `;
  document.head.appendChild(style);
});
// ...existing code...

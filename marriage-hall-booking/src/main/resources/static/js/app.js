/* Marriage Hall Booking Management - Vanilla JS frontend (fetch API) */
(function () {
  'use strict';

  const API = '/api/v1/hall-bookings';

  // ---- state -------------------------------------------------------------
  let allBookings = [];
  let activeFilter = null;
  let pendingCancelId = null;

  // ---- element helpers ---------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const bookingModal = new bootstrap.Modal($('bookingModal'));
  const cancelModal = new bootstrap.Modal($('cancelModal'));

  // ---- utilities ---------------------------------------------------------
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function formatMoney(value) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(Number(value) || 0);
  }

  function formatDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function toIsoLocal(date) {
    const p = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
  }

  function tomorrowIso() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toIsoLocal(d);
  }

  function statusBadge(status) {
    const s = String(status || '').toUpperCase();
    const cls = {
      CONFIRMED: 'text-bg-success',
      PENDING: 'text-bg-warning',
      CANCELLED: 'text-bg-danger'
    }[s] || 'text-bg-secondary';

    return `<span class="badge status-badge ${cls}">${escapeHtml(s)}</span>`;
  }

  function showToast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type} border-0`;
    el.setAttribute('role', 'alert');
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto"
        data-bs-dismiss="toast" aria-label="Close"></button></div>`;

    $('toastArea').appendChild(el);
    const toast = new bootstrap.Toast(el, { delay: 4500 });
    el.addEventListener('hidden.bs.toast', () => el.remove());
    toast.show();
  }

  // ---- API layer ---------------------------------------------------------
  class ApiError extends Error {
    constructor(status, message, fields) {
      super(message);
      this.status = status;
      this.fields = fields || {};
    }
  }

  async function request(url, options = {}) {
    let response;

    try {
      response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        ...options,
      });
    } catch (e) {
      throw new ApiError(0, 'Cannot reach the server. Is the Spring Boot application running?');
    }

    if (response.ok) {
      if (response.status === 204) return null;
      return response.json();
    }

    let body = null;
    try {
      body = await response.json();
    } catch (e) {
      // The error response may not contain JSON.
    }

    if (body && typeof body.error === 'string') {
      throw new ApiError(response.status, body.error);
    }

    if (response.status === 400 && body && typeof body === 'object' && !body.status) {
      const fields = body;
      throw new ApiError(400, Object.values(fields).join('. '), fields);
    }

    throw new ApiError(response.status, `Request failed (HTTP ${response.status}).`);
  }

  const api = {
    list: () => request(API),
    get: (id) => request(`${API}/${id}`),
    create: (data) => request(API, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id, data) => request(`${API}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    cancel: (id) => request(`${API}/${id}`, {
      method: 'DELETE'
    }),
    deleteCancelled: (id) => request(`${API}/${id}/permanent`, {
      method: 'DELETE'
    }),
    report: (type, params) =>
        request(`${API}/reports/${type}?${new URLSearchParams(params)}`),
  };

  // ---- rendering ---------------------------------------------------------
  function renderSummary() {
    const confirmed = allBookings.filter(
        (b) => b.bookingStatus.toUpperCase() === 'CONFIRMED'
    );

    $('statTotal').textContent = allBookings.length;
    $('statConfirmed').textContent = confirmed.length;
    $('statPending').textContent = allBookings.filter(
        (b) => b.bookingStatus.toUpperCase() === 'PENDING'
    ).length;
    $('statRevenue').textContent = formatMoney(
        confirmed.reduce((sum, b) => sum + Number(b.rentAmount), 0)
    );

    const names = [...new Set(allBookings.map((b) => b.hallName))].sort();
    $('hallList').innerHTML = names
        .map((n) => `<option value="${escapeHtml(n)}"></option>`)
        .join('');
  }

  function renderTable(rows) {
    const body = $('bookingBody');

    if (!rows.length) {
      body.innerHTML = '<tr class="empty-row"><td colspan="8">No bookings found.</td></tr>';
      $('rowCount').textContent = '0 bookings';
      return;
    }

    const sorted = [...rows].sort(
        (a, b) => a.eventDate.localeCompare(b.eventDate) || a.bookingID - b.bookingID
    );

    body.innerHTML = sorted.map((b) => {
      const cancelled = b.bookingStatus.toUpperCase() === 'CANCELLED';

      return `<tr>
        <td>${b.bookingID}</td>
        <td class="cell-wrap">${escapeHtml(b.customerName)}</td>
        <td class="cell-wrap">${escapeHtml(b.hallName)}</td>
        <td>${formatDate(b.eventDate)}</td>
        <td class="text-end">${b.hallCapacity}</td>
        <td class="text-end">${formatMoney(b.rentAmount)}</td>
        <td>${statusBadge(b.bookingStatus)}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary"
            data-action="edit" data-id="${b.bookingID}">Edit</button>

          <button class="btn btn-sm btn-outline-danger"
            data-action="cancel" data-id="${b.bookingID}"
            ${cancelled ? 'disabled title="Already cancelled"' : ''}>Cancel</button>

          ${cancelled ? `<button type="button" class="btn btn-sm btn-outline-dark"
            data-action="delete" data-id="${b.bookingID}"
            aria-label="Delete cancelled booking ${b.bookingID}"
            title="Permanently delete cancelled booking">🗑 Delete</button>` : ''}
        </td>
      </tr>`;
    }).join('');

    $('rowCount').textContent =
        `${rows.length} booking${rows.length === 1 ? '' : 's'}`;
  }

  function setFilterLabel() {
    $('filterLabel').textContent = activeFilter ? activeFilter.label : 'All bookings';
    $('filterLabel').className =
        'badge ms-2 ' + (activeFilter ? 'text-bg-info' : 'text-bg-secondary');
  }

  // ---- data loading ------------------------------------------------------
  async function refresh() {
    try {
      allBookings = await api.list();
      renderSummary();

      const rows = activeFilter ? await activeFilter.load() : allBookings;
      renderTable(rows);
      setFilterLabel();
    } catch (e) {
      renderTable([]);
      showToast(e.message, 'danger');
    }
  }

  function applyFilter(label, load) {
    activeFilter = { label, load };
    return refresh();
  }

  function clearFilter() {
    activeFilter = null;
    return refresh();
  }

  // ---- report forms ------------------------------------------------------
  $('formDates').addEventListener('submit', (e) => {
    e.preventDefault();

    const start = $('repStart').value;
    const end = $('repEnd').value;

    if (!start || !end) {
      return showToast('Select both a start and end date.', 'warning');
    }

    if (end < start) {
      return showToast('Start date must be on or before the end date.', 'warning');
    }

    applyFilter(
        `Events ${formatDate(start)} to ${formatDate(end)}`,
        () => api.report('dates', { start, end })
    );
  });

  $('formCapacity').addEventListener('submit', (e) => {
    e.preventDefault();

    const minCapacity = $('repCapacity').value;

    if (minCapacity === '' || Number(minCapacity) < 0) {
      return showToast('Enter a valid minimum capacity.', 'warning');
    }

    applyFilter(
        `Capacity ≥ ${minCapacity}`,
        () => api.report('capacity', { minCapacity })
    );
  });

  $('formStatus').addEventListener('submit', (e) => {
    e.preventDefault();

    const status = $('repStatus').value;
    applyFilter(`Status: ${status}`, () => api.report('status', { status }));
  });

  $('btnShowAll').addEventListener('click', () => {
    ['repStart', 'repEnd', 'repCapacity'].forEach((id) => {
      $(id).value = '';
    });
    clearFilter();
  });

  // ---- create / edit form -----------------------------------------------
  const form = $('bookingForm');
  const fieldIds = [
    'customerName',
    'hallName',
    'eventDate',
    'hallCapacity',
    'rentAmount',
    'bookingStatus'
  ];

  function resetFormState() {
    form.classList.remove('was-validated');
    fieldIds.forEach((id) => $(id).classList.remove('is-invalid'));
    $('formError').classList.add('d-none');
    $('formError').textContent = '';
  }

  function openForm(booking) {
    resetFormState();
    form.reset();
    $('eventDate').min = tomorrowIso();
    $('bookingId').value = booking ? booking.bookingID : '';
    $('bookingModalTitle').textContent =
        booking ? `Edit Booking #${booking.bookingID}` : 'New Booking';

    if (booking) {
      fieldIds.forEach((id) => {
        $(id).value = booking[id];
      });
    } else {
      $('bookingStatus').value = 'CONFIRMED';
    }

    bookingModal.show();
  }

  $('btnAdd').addEventListener('click', () => openForm(null));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('formError').classList.add('d-none');
    form.classList.add('was-validated');

    if (!form.checkValidity()) return;

    const payload = {
      customerName: $('customerName').value.trim(),
      hallName: $('hallName').value.trim(),
      eventDate: $('eventDate').value,
      hallCapacity: parseInt($('hallCapacity').value, 10),
      rentAmount: parseFloat($('rentAmount').value),
      bookingStatus: $('bookingStatus').value,
    };

    if (!payload.customerName || !payload.hallName) {
      form.classList.add('was-validated');
      return;
    }

    const id = $('bookingId').value;
    $('btnSave').disabled = true;

    try {
      if (id) {
        await api.update(id, payload);
        showToast('Booking updated successfully.');
      } else {
        await api.create(payload);
        showToast('Booking created successfully.');
      }

      bookingModal.hide();
      await refresh();
    } catch (err) {
      let mapped = false;

      Object.keys(err.fields || {}).forEach((field) => {
        const input = $(field);

        if (input) {
          input.classList.add('is-invalid');
          const feedback = input.parentElement.querySelector('.invalid-feedback');

          if (feedback) {
            feedback.textContent = err.fields[field];
          }

          mapped = true;
        }
      });

      if (!mapped || err.status !== 400) {
        $('formError').textContent = err.message;
        $('formError').classList.remove('d-none');
      }
    } finally {
      $('btnSave').disabled = false;
    }
  });

  // ---- table actions (edit / cancel / delete) ---------------------------
  $('bookingBody').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const id = btn.dataset.id;
    const booking = allBookings.find((x) => String(x.bookingID) === id);

    if (btn.dataset.action === 'edit') {
      try {
        openForm(await api.get(id));
      } catch (err) {
        showToast(err.message, 'danger');
      }
    } else if (btn.dataset.action === 'cancel') {
      pendingCancelId = id;
      $('cancelModalText').textContent = booking
          ? `Cancel booking #${booking.bookingID} for ${booking.customerName} at ${booking.hallName} on ${formatDate(booking.eventDate)}? Its status will be set to CANCELLED.`
          : `Cancel booking #${id}?`;

      cancelModal.show();
    } else if (btn.dataset.action === 'delete') {
      if (!booking || booking.bookingStatus.toUpperCase() !== 'CANCELLED') {
        showToast('Only cancelled bookings can be permanently deleted.', 'warning');
        return;
      }

      const confirmed = window.confirm(
          `Permanently delete booking #${booking.bookingID} for ${booking.customerName}? This cannot be undone.`
      );

      if (!confirmed) return;

      try {
        await api.deleteCancelled(id);
        showToast('Cancelled booking deleted.');
        await refresh();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    }
  });

  $('btnConfirmCancel').addEventListener('click', async () => {
    if (!pendingCancelId) return;

    const btn = $('btnConfirmCancel');
    btn.disabled = true;

    try {
      await api.cancel(pendingCancelId);
      cancelModal.hide();
      showToast('Booking cancelled.');
      await refresh();
    } catch (err) {
      cancelModal.hide();
      showToast(err.message, 'danger');
    } finally {
      btn.disabled = false;
      pendingCancelId = null;
    }
  });

  // ---- init --------------------------------------------------------------
  refresh();
})();
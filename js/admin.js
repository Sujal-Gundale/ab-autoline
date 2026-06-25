/* ==========================================================================
   AB AUTOLINE - Administrative Panel Functionality
   ========================================================================== */

let tempImageBase64 = ''; // Store Base64 uploaded image string

document.addEventListener('DOMContentLoaded', () => {
  // Check auth state
  checkAuthentication();
  
  // Initialize tab toggle behavior
  initAdminTabs();
  
  // Authenticate submission
  initAuthForm();
  
  // Logout action
  initLogout();
  
  // File upload logic
  initGalleryUploadPreview();
  
  // Gallery upload submission
  initGalleryUploadForm();
  
  // Booking CSV export
  initCSVExport();

  // Storage listener to live-sync appointments/data changes across tabs
  window.addEventListener('storage', () => {
    const isAuth = sessionStorage.getItem('ab_autoline_authenticated') === 'true';
    if (isAuth) {
      loadDashboardData();
    }
  });
});

/* ==========================================================================
   Security & Session Authentication
   ========================================================================== */
function checkAuthentication() {
  const authScreen = document.getElementById('auth-screen');
  const isAuth = sessionStorage.getItem('ab_autoline_authenticated') === 'true';
  
  if (isAuth && authScreen) {
    authScreen.style.opacity = '0';
    setTimeout(() => {
      authScreen.style.display = 'none';
    }, 200);
    loadDashboardData();
  }
}

function initAuthForm() {
  const form = document.getElementById('admin-auth-form');
  const authScreen = document.getElementById('auth-screen');
  const errorMsg = document.getElementById('auth-error-msg');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const password = document.getElementById('admin-password').value;
      
      // Strict password checking
      if (password === 'admin123') {
        sessionStorage.setItem('ab_autoline_authenticated', 'true');
        errorMsg.style.display = 'none';
        
        if (authScreen) {
          authScreen.style.opacity = '0';
          setTimeout(() => {
            authScreen.style.display = 'none';
          }, 200);
        }
        
        loadDashboardData();
      } else {
        errorMsg.style.display = 'block';
        document.getElementById('admin-password').value = '';
        document.getElementById('admin-password').focus();
      }
    });
  }
}

function initLogout() {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to log out from the dashboard?')) {
        sessionStorage.removeItem('ab_autoline_authenticated');
        window.location.reload();
      }
    });
  }
}

/* ==========================================================================
   Stats & Data Loading Orchestrator
   ========================================================================== */
function loadDashboardData() {
  updateStatsRibbon();
  renderAppointmentsTable();
  renderAdminGallery();
}

function updateStatsRibbon() {
  const totalEl = document.getElementById('stat-total-bookings');
  const pendingEl = document.getElementById('stat-pending-bookings');
  const photosEl = document.getElementById('stat-gallery-photos');
  
  const appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
  const gallery = JSON.parse(localStorage.getItem('ab_autoline_gallery')) || [];
  
  const pendingCount = appointments.filter(a => a.status === 'Pending').length;
  
  if (totalEl) totalEl.innerText = appointments.length;
  if (pendingEl) pendingEl.innerText = pendingCount;
  if (photosEl) photosEl.innerText = gallery.length;
}

/* ==========================================================================
   Tab Navigation Switches
   ========================================================================== */
function initAdminTabs() {
  const tabs = document.querySelectorAll('.admin-tab-btn');
  const panels = document.querySelectorAll('.admin-tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      
      // Deactivate other tabs
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      
      // Activate clicked
      tab.classList.add('active');
      const targetPanel = document.getElementById(`tab-${target}`);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   Appointments Management Table
   ========================================================================== */
function renderAppointmentsTable() {
  const tbody = document.getElementById('appointments-tbody');
  if (!tbody) return;

  const appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
  
  // Sort: Newest submissions first
  appointments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  tbody.innerHTML = '';

  if (appointments.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <p>No bookings received yet.</p>
        </td>
      </tr>
    `;
    return;
  }

  appointments.forEach(appt => {
    const tr = document.createElement('tr');
    tr.id = `appt-row-${appt.id}`;
    
    // Status select rendering
    const statuses = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
    let statusOptionsHTML = '';
    statuses.forEach(s => {
      const selected = appt.status === s ? 'selected' : '';
      statusOptionsHTML += `<option value="${s}" ${selected}>${s}</option>`;
    });

    // Badge styling depending on status
    let statusClass = 'badge-pending';
    if (appt.status === 'In Progress') statusClass = 'badge-progress';
    else if (appt.status === 'Completed') statusClass = 'badge-completed';
    else if (appt.status === 'Cancelled') statusClass = 'badge-cancelled';

    tr.innerHTML = `
      <td><strong>${escapeHtml(appt.name)}</strong></td>
      <td><a href="tel:${escapeHtml(appt.phone)}" style="color: var(--accent-primary); font-weight: 500;">${escapeHtml(appt.phone)}</a></td>
      <td><span class="gallery-label" style="font-size: 0.8rem;">${escapeHtml(appt.service)}</span></td>
      <td>${escapeHtml(appt.date)}</td>
      <td>
        <select class="select-status ${statusClass}" data-id="${appt.id}">
          ${statusOptionsHTML}
        </select>
      </td>
      <td style="text-align: center;">
        <button class="btn-icon delete-appt-btn" data-id="${appt.id}" title="Delete Booking">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </td>
    `;
    
    tbody.appendChild(tr);
  });

  // Bind change and delete events
  bindTableActions();
}

function bindTableActions() {
  // Status change event
  const statusSelectors = document.querySelectorAll('.select-status');
  statusSelectors.forEach(select => {
    select.addEventListener('change', (e) => {
      const apptId = select.getAttribute('data-id');
      const newStatus = select.value;
      
      updateAppointmentStatus(apptId, newStatus, select);
    });
  });

  // Delete event
  const deleteBtns = document.querySelectorAll('.delete-appt-btn');
  deleteBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const apptId = btn.getAttribute('data-id');
      if (confirm('Are you sure you want to delete this booking record permanently?')) {
        deleteAppointment(apptId);
      }
    });
  });
}

function updateAppointmentStatus(id, newStatus, selectElement) {
  const appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
  const index = appointments.findIndex(a => a.id === id);
  
  if (index !== -1) {
    appointments[index].status = newStatus;
    localStorage.setItem('ab_autoline_appointments', JSON.stringify(appointments));
    
    // Update badge color classes
    selectElement.className = 'select-status'; // reset
    let statusClass = 'badge-pending';
    if (newStatus === 'In Progress') statusClass = 'badge-progress';
    else if (newStatus === 'Completed') statusClass = 'badge-completed';
    else if (newStatus === 'Cancelled') statusClass = 'badge-cancelled';
    selectElement.classList.add(statusClass);
    
    updateStatsRibbon();
  }
}

function deleteAppointment(id) {
  let appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
  appointments = appointments.filter(a => a.id !== id);
  localStorage.setItem('ab_autoline_appointments', JSON.stringify(appointments));
  
  loadDashboardData();
}

/* ==========================================================================
   CSV Spreadsheet Export Function
   ========================================================================== */
function initCSVExport() {
  const exportBtn = document.getElementById('export-bookings-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
      if (appointments.length === 0) {
        alert('No booking records to export.');
        return;
      }

      // Headers
      let csvContent = 'data:text/csv;charset=utf-8,ID,Customer Name,Phone,Service Requested,Preferred Date,Booking Submitted Time,Status\r\n';
      
      // Rows
      appointments.forEach(appt => {
        const row = [
          appt.id,
          `"${appt.name.replace(/"/g, '""')}"`,
          appt.phone,
          `"${appt.service.replace(/"/g, '""')}"`,
          appt.date,
          appt.timestamp,
          appt.status
        ].join(',');
        
        csvContent += row + '\r\n';
      });

      // Download trigger
      const encodedUri = encodeURI(csvContent);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', encodedUri);
      downloadAnchor.setAttribute('download', `ab_autoline_bookings_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
    });
  }
}

/* ==========================================================================
   Before & After Gallery Management Uploads
   ========================================================================== */
function initGalleryUploadPreview() {
  const fileInput = document.getElementById('gallery-file-input');
  const urlInput = document.getElementById('gallery-url-input');
  const previewContainer = document.getElementById('upload-preview-container');
  const nameLabel = document.getElementById('file-name-label');

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (file) {
        // Update labels
        nameLabel.innerText = file.name;
        if (urlInput) urlInput.value = ''; // prioritize file upload
        
        const reader = new FileReader();
        reader.onload = (e) => {
          tempImageBase64 = e.target.result;
          previewContainer.innerHTML = `<img src="${tempImageBase64}" alt="Upload Preview">`;
        };
        reader.readAsDataURL(file);
      } else {
        nameLabel.innerText = 'No file selected';
      }
    });
  }

  if (urlInput) {
    urlInput.addEventListener('input', () => {
      const url = urlInput.value.trim();
      if (url) {
        // Reset file values
        if (fileInput) fileInput.value = '';
        if (nameLabel) nameLabel.innerText = 'No file selected';
        tempImageBase64 = '';
        
        previewContainer.innerHTML = `<img src="${url}" alt="Upload Preview" onerror="this.parentElement.innerHTML='<p style=\'color:red;\'>Invalid Image URL preview</p>'">`;
      } else {
        previewContainer.innerHTML = '<p>Image preview will load here</p>';
      }
    });
  }
}

function initGalleryUploadForm() {
  const form = document.getElementById('gallery-upload-form');
  const previewContainer = document.getElementById('upload-preview-container');
  const nameLabel = document.getElementById('file-name-label');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const title = document.getElementById('gallery-title').value.trim();
      const urlValue = document.getElementById('gallery-url-input').value.trim();
      
      let finalImage = '';

      if (tempImageBase64) {
        finalImage = tempImageBase64;
      } else if (urlValue) {
        finalImage = urlValue;
      } else {
        alert('Please choose an image file or enter an image URL.');
        return;
      }

      const newItem = {
        id: 'gal_' + Date.now(),
        title: title,
        image: finalImage,
        isDefault: false
      };

      // Save to localStorage
      const gallery = JSON.parse(localStorage.getItem('ab_autoline_gallery')) || [];
      gallery.push(newItem);
      localStorage.setItem('ab_autoline_gallery', JSON.stringify(gallery));

      // Reset
      form.reset();
      tempImageBase64 = '';
      if (nameLabel) nameLabel.innerText = 'No file selected';
      if (previewContainer) previewContainer.innerHTML = '<p>Image preview will load here</p>';
      
      // Reload admin gallery lists
      loadDashboardData();
      alert('Project transformation image added to client gallery successfully!');
    });
  }
}

function renderAdminGallery() {
  const container = document.getElementById('admin-gallery-items-container');
  if (!container) return;

  const gallery = JSON.parse(localStorage.getItem('ab_autoline_gallery')) || [];
  container.innerHTML = '';

  if (gallery.length === 0) {
    container.innerHTML = '<p class="empty-state" style="grid-column: span 3;">No photos in database.</p>';
    return;
  }

  gallery.forEach(item => {
    const card = document.createElement('div');
    card.className = 'admin-gallery-item';
    
    // Hide delete button or warn if it's default to maintain basic demo state
    const deleteButtonHTML = item.isDefault 
      ? `<span class="badge badge-progress" style="padding: 2px 6px; font-size: 0.65rem;">System</span>`
      : `<button class="btn-icon delete-gal-btn" data-id="${item.id}" title="Remove Image" style="padding: 2px; color: var(--danger);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>`;

    card.innerHTML = `
      <img src="${item.image}" alt="${escapeHtml(item.title)}" class="admin-gallery-thumb">
      <div class="admin-gallery-details">
        <h4 title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
        ${deleteButtonHTML}
      </div>
    `;
    
    container.appendChild(card);
  });

  // Bind gallery deletes
  const deleteGalBtns = document.querySelectorAll('.delete-gal-btn');
  deleteGalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm('Are you sure you want to remove this project photo from the gallery?')) {
        deleteGalleryItem(id);
      }
    });
  });
}

function deleteGalleryItem(id) {
  let gallery = JSON.parse(localStorage.getItem('ab_autoline_gallery')) || [];
  gallery = gallery.filter(item => item.id !== id);
  localStorage.setItem('ab_autoline_gallery', JSON.stringify(gallery));
  
  loadDashboardData();
}

/* ==========================================================================
   Helper Escaping Function
   ========================================================================== */
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

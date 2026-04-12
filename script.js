// ============================================================
// script.js — Azlaan Fragrances · All Logic
// ============================================================

// ── WhatsApp number (change this!) ───────────────────────────
const WA_NUMBER = '919238516041';

// ── Toast ─────────────────────────────────────────────────────
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast${type === 'error' ? ' error' : ''}`;
  const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ── Alert boxes (auth pages) ──────────────────────────────────
function showAlert(type, message) {
  const el = document.getElementById(`alert-${type}`);
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 5000);
}
function clearAlerts() {
  ['alert-error', 'alert-success'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('show');
  });
}

// ── Auth state ────────────────────────────────────────────────
function checkAuth() {
  const raw = localStorage.getItem('azlaan_user');
  const authNav     = document.getElementById('auth-nav');
  const signupNav   = document.getElementById('signup-nav');
  const logoutNav   = document.getElementById('logout-nav');
  const adminNav    = document.getElementById('admin-nav');
  const userNameNav = document.getElementById('user-name-nav');

  if (raw) {
    const user = JSON.parse(raw);
    if (authNav)   authNav.style.display   = 'none';
    if (signupNav) signupNav.style.display = 'none';
    if (logoutNav) logoutNav.style.display = 'block';
    if (userNameNav) {
      userNameNav.style.display = 'block';
      userNameNav.innerHTML = `<i class="fas fa-user"></i> ${user.name}`;
    }
    if (user.email === 'mohdhassanraza55@gmail.com' && adminNav) {
      adminNav.style.display = 'block';
    }
  } else {
    if (authNav)     authNav.style.display   = 'block';
    if (signupNav)   signupNav.style.display = 'block';
    if (logoutNav)   logoutNav.style.display = 'none';
    if (adminNav)    adminNav.style.display  = 'none';
    if (userNameNav) userNameNav.style.display = 'none';
  }
}

// ── Logout ────────────────────────────────────────────────────
function setupLogout() {
  const btn = document.getElementById('logout-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    localStorage.removeItem('azlaan_user');
    showToast('Logged out successfully');
    setTimeout(() => window.location.href = 'index.html', 900);
  });
}

// ── Mobile menu ───────────────────────────────────────────────
const menuToggle = document.getElementById('mobile-menu');
if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    document.querySelector('.nav-links').classList.toggle('active');
  });
}

// ── Escape HTML ───────────────────────────────────────────────
function escapeHtml(text) {
  if (text == null) return '';
  const d = document.createElement('div');
  d.textContent = String(text);
  return d.innerHTML;
}

// ── Format price ──────────────────────────────────────────────
function formatPrice(price) {
  return '₹' + Number(price).toLocaleString('en-IN');
}

// ── Get Badge HTML ────────────────────────────────────────────
function getBadgeHTML(badgeType) {
  switch(badgeType) {
    case 'premium':
      return '<i class="fas fa-crown"></i> Premium';
    case 'new':
      return '<i class="fas fa-star"></i> New Arrival';
    case 'top':
      return '<i class="fas fa-fire"></i> Top Selling';
    default:
      return '';
  }
}

function getBadgeClass(badgeType) {
  switch(badgeType) {
    case 'premium': return 'badge-premium';
    case 'new': return 'badge-new';
    case 'top': return 'badge-top';
    default: return '';
  }
}

// ── Calculate Discount Percentage ─────────────────────────────
function getDiscountPercent(mrp, price) {
  if (!mrp || mrp <= price) return null;
  const discount = Math.round(((mrp - price) / mrp) * 100);
  return discount;
}

// ============================================================
// SIGNUP
// ============================================================
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();

    const name     = document.getElementById('signupName').value.trim();
    const email    = document.getElementById('signupEmail').value.trim().toLowerCase();
    const mobile   = document.getElementById('signupMobile').value.trim();
    const password = document.getElementById('signupPassword').value;
    const btn      = document.getElementById('signup-submit-btn');

    if (!name || !email || !mobile || !password) {
      return showAlert('error', 'Please fill in all fields.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showAlert('error', 'Please enter a valid email address.');
    }
    if (!/^\+\d{10,15}$/.test(mobile)) {
      return showAlert('error', 'Enter mobile with country code e.g. +919238516041');
    }
    if (password.length < 6) {
      return showAlert('error', 'Password must be at least 6 characters.');
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating…';

    try {
      const { data: existing } = await supabase
        .from('users')
        .select('email, mobile')
        .or(`email.eq.${email},mobile.eq.${mobile}`);

      if (existing && existing.length > 0) {
        const dup = existing[0];
        const msg = dup.email === email
          ? 'Email already registered! Please login.'
          : 'Mobile number already registered!';
        return showAlert('error', msg);
      }

      const { error } = await supabase
        .from('users')
        .insert([{ name, email, mobile, password }]);

      if (error) throw error;

      showAlert('success', 'Account created! Redirecting to login…');
      showToast('Welcome to Azlaan Fragrances!');
      setTimeout(() => window.location.href = 'login.html', 1500);

    } catch (err) {
      showAlert('error', err.message || 'Error creating account. Try again.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
    }
  });
}

// ============================================================
// LOGIN
// ============================================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();

    const identifier = document.getElementById('loginIdentifier').value.trim();
    const password   = document.getElementById('loginPassword').value;
    const btn        = document.getElementById('login-submit-btn');

    if (!identifier || !password) {
      return showAlert('error', 'Please fill in all fields.');
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in…';

    try {
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq.${identifier},mobile.eq.${identifier}`);

      if (error) throw error;

      if (!users || users.length === 0) {
        return showAlert('error', 'No account found. Please sign up first.');
      }

      const user = users[0];

      if (user.password !== password) {
        return showAlert('error', 'Incorrect password. Please try again.');
      }

      localStorage.setItem('azlaan_user', JSON.stringify({
        id: user.id, name: user.name, email: user.email, mobile: user.mobile
      }));

      showAlert('success', `Welcome back, ${user.name}!`);
      showToast(`Welcome back, ${user.name}!`);
      setTimeout(() => window.location.href = 'index.html', 900);

    } catch (err) {
      showAlert('error', err.message || 'Login failed. Try again.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
    }
  });
}

// ============================================================
// PRODUCTS — Featured (home, 4 items)
// ============================================================
async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .limit(4);

  if (error) {
    container.innerHTML = '<p style="text-align:center;color:#5a5448;">Error loading products.</p>';
    return;
  }

  if (!products || products.length === 0) {
    container.innerHTML = `
      <div class="loading-spinner" style="grid-column:1/-1;">
        <i class="fas fa-wind"></i> No fragrances yet. Check back soon!
      </div>`;
    return;
  }

  container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
}

// ============================================================
// PRODUCTS — All (products page)
// ============================================================
async function loadAllProducts() {
  const container = document.getElementById('all-products');
  if (!container) return;

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    container.innerHTML = '<p style="text-align:center;color:#5a5448;">Error loading products.</p>';
    return;
  }

  if (!products || products.length === 0) {
    container.innerHTML = `
      <div class="loading-spinner" style="grid-column:1/-1;">
        <i class="fas fa-wind"></i> No fragrances available yet.
      </div>`;
    return;
  }

  container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
}

// ── Render Product Card (with click to open modal) ────────────
function renderProductCard(p, i = 0) {
  const imgSrc = p.image_url || 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400';
  const shortDesc = (p.description || '').substring(0, 80);
  const badgeHTML = getBadgeHTML(p.badge);
  const badgeClass = getBadgeClass(p.badge);
  const discount = getDiscountPercent(p.mrp, p.price);
  
  return `
    <div class="product-card" data-product='${JSON.stringify(p)}' onclick="openProductModal(${p.id})" style="animation-delay:${i * 0.07}s; cursor:pointer;">
      <div class="product-image-wrap">
        <img
          src="${escapeHtml(imgSrc)}"
          alt="${escapeHtml(p.name)}"
          class="product-image"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1541643600914-78b084683702?w=400'"
        />
        ${badgeHTML ? `<div class="product-badge ${badgeClass}">${badgeHTML}</div>` : ''}
        ${discount ? `<div class="product-discount-badge">-${discount}%</div>` : ''}
      </div>
      <div class="product-info">
        <h3 class="product-name">${escapeHtml(p.name)}</h3>
        
        <p class="product-description">${escapeHtml(shortDesc)}${(p.description || '').length > 80 ? '...' : ''}</p>
        <div class="product-price-row">
          <p class="product-price">${formatPrice(p.price)}</p>
          ${p.mrp && p.mrp > p.price ? `<span class="product-mrp"><strike>${formatPrice(p.mrp)}</strike></span>` : ''}
        </div>
        <div class="product-card-hint">
          <i class="fas fa-eye"></i> Click to view details
        </div>
      </div>
    </div>`;
}

// ── Open Product Modal with Full Details ──────────────────────
async function openProductModal(productId) {
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .single();

  if (error || !product) {
    showToast('Error loading product details.', 'error');
    return;
  }

  const modal = document.getElementById('productModal');
  const modalName = document.getElementById('modalName');
  const modalPrice = document.getElementById('modalPrice');
  const modalMrp = document.getElementById('modalMrp');
  const modalDiscount = document.getElementById('modalDiscount');
  const modalDescription = document.getElementById('modalDescription');
  const modalImage = document.getElementById('modalImage');
  const modalWhatsappBtn = document.getElementById('modalWhatsappBtn');
  const modalBadge = document.getElementById('modalBadge');

  const imgSrc = product.image_url || 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400';
  const waText = encodeURIComponent(`Hi! I want to order ${product.name} - ${formatPrice(product.price)}`);
  const badgeHTML = getBadgeHTML(product.badge);
  const discount = getDiscountPercent(product.mrp, product.price);

  modalName.textContent = product.name;
  modalPrice.textContent = formatPrice(product.price);
  
  if (product.mrp && product.mrp > product.price) {
    modalMrp.innerHTML = `<strike>${formatPrice(product.mrp)}</strike>`;
    modalMrp.style.display = 'inline';
    if (discount) {
      modalDiscount.textContent = `Save ${discount}%`;
      modalDiscount.style.display = 'inline';
    } else {
      modalDiscount.style.display = 'none';
    }
  } else {
    modalMrp.style.display = 'none';
    modalDiscount.style.display = 'none';
  }
  
  if (badgeHTML) {
    modalBadge.innerHTML = badgeHTML;
    modalBadge.style.display = 'flex';
    modalBadge.className = `product-modal-badge ${getBadgeClass(product.badge)}`;
  } else {
    modalBadge.style.display = 'none';
  }
  
  modalDescription.textContent = product.description || 'No description available. This premium fragrance is crafted with the finest ingredients to provide an unforgettable experience.';
  modalImage.src = imgSrc;
  modalImage.alt = product.name;
  modalWhatsappBtn.href = `https://wa.me/${WA_NUMBER}?text=${waText}`;

  modal.style.display = 'flex';
}

// ── Close Product Modal ───────────────────────────────────────
function closeProductModal() {
  const modal = document.getElementById('productModal');
  if (modal) modal.style.display = 'none';
}

// ============================================================
// ADMIN — Load products grid
// ============================================================
async function loadAdminProducts() {
  const container = document.getElementById('adminProductsGrid');
  if (!container) return;

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    container.innerHTML = '<p style="color:#fca5a5;">Error loading products.</p>';
    return;
  }

  if (!products || products.length === 0) {
    container.innerHTML = '<p style="color:#5a5448;grid-column:1/-1;">No products yet. Add your first one above!</p>';
    return;
  }

  container.innerHTML = products.map(p => {
    const shortDesc = (p.description || '').substring(0, 80);
    const badgeText = p.badge === 'premium' ? '⭐ Premium' : p.badge === 'new' ? '🆕 New' : p.badge === 'top' ? '🔥 Top' : 'None';
    return `
    <div class="admin-product-card">
      <img
        src="${escapeHtml(p.image_url || '')}"
        alt="${escapeHtml(p.name)}"
        onerror="this.src='https://images.unsplash.com/photo-1541643600914-78b084683702?w=400'"
      />
      <div class="admin-product-info">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="admin-price">${formatPrice(p.price)}</p>
        ${p.mrp ? `<p class="admin-mrp">MRP: ${formatPrice(p.mrp)}</p>` : ''}
        <p class="admin-badge">Badge: ${badgeText}</p>
        <p class="admin-desc">${escapeHtml(shortDesc)}${(p.description || '').length > 80 ? '…' : ''}</p>
      </div>
      <div class="admin-actions">
        <button onclick="openEditModal(${p.id})" class="edit-btn">
          <i class="fas fa-edit"></i> Edit
        </button>
        <button onclick="deleteProduct(${p.id})" class="delete-btn">
          <i class="fas fa-trash"></i> Delete
        </button>
      </div>
    </div>`;
  }).join('');
}

// ── Add Product ───────────────────────────────────────────────
async function addProduct(event) {
  event.preventDefault();
  const btn = event.submitter || document.querySelector('#addProductForm .admin-submit-btn');

  const name        = document.getElementById('productName').value.trim();
  const price       = parseFloat(document.getElementById('productPrice').value);
  const mrp         = document.getElementById('productMrp').value ? parseFloat(document.getElementById('productMrp').value) : null;
  const badge       = document.getElementById('productBadge').value;
  const description = document.getElementById('productDescription').value.trim();
  const image_url   = document.getElementById('productImage').value.trim();

  if (!name || isNaN(price) || !description) {
    return showToast('Please fill all required fields.', 'error');
  }

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding…'; }

  const { error } = await supabase
    .from('products')
    .insert([{ name, price, mrp, badge, description, image_url }]);

  if (error) {
    showToast('Error adding product: ' + error.message, 'error');
  } else {
    showToast('Product added successfully!');
    document.getElementById('addProductForm').reset();
    loadAdminProducts();
  }

  if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Add Product'; }
}

// ── Delete Product ─────────────────────────────────────────────
async function deleteProduct(id) {
  if (!confirm('Delete this product? This cannot be undone.')) return;

  const { error } = await supabase.from('products').delete().eq('id', id);

  if (error) {
    showToast('Error deleting product.', 'error');
  } else {
    showToast('Product deleted.');
    loadAdminProducts();
  }
}

// ── Edit Modal ────────────────────────────────────────────────
function openEditModal(id) {
  const modal = document.getElementById('editModal');
  if (!modal) return;
  modal.style.display = 'flex';

  supabase.from('products').select('*').eq('id', id).single().then(({ data, error }) => {
    if (error || !data) return showToast('Error loading product.', 'error');
    document.getElementById('editId').value          = data.id;
    document.getElementById('editName').value        = data.name;
    document.getElementById('editPrice').value       = data.price;
    document.getElementById('editMrp').value         = data.mrp || '';
    document.getElementById('editBadge').value       = data.badge || 'none';
    document.getElementById('editDescription').value = data.description || '';
    document.getElementById('editImage').value       = data.image_url || '';
  });
}

// ── Update Product ────────────────────────────────────────────
async function updateProduct(event) {
  event.preventDefault();
  const btn = event.submitter || document.querySelector('#editProductForm .admin-submit-btn');

  const id          = document.getElementById('editId').value;
  const name        = document.getElementById('editName').value.trim();
  const price       = parseFloat(document.getElementById('editPrice').value);
  const mrp         = document.getElementById('editMrp').value ? parseFloat(document.getElementById('editMrp').value) : null;
  const badge       = document.getElementById('editBadge').value;
  const description = document.getElementById('editDescription').value.trim();
  const image_url   = document.getElementById('editImage').value.trim();

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating…'; }

  const { error } = await supabase
    .from('products')
    .update({ name, price, mrp, badge, description, image_url })
    .eq('id', id);

  if (error) {
    showToast('Error updating product.', 'error');
  } else {
    showToast('Product updated!');
    document.getElementById('editModal').style.display = 'none';
    loadAdminProducts();
  }

  if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Update Product'; }
}

// ── Admin Access Check ────────────────────────────────────────
function checkAdminAccess() {
  const raw = localStorage.getItem('azlaan_user');
  if (!raw) {
    showToast('Please login first.', 'error');
    setTimeout(() => window.location.href = 'login.html', 1500);
    return false;
  }
  const user = JSON.parse(raw);
  if (user.email !== 'mohdhassanraza55@gmail.com') {
    showToast('Admin access only.', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return false;
  }
  return true;
}

// ── Form listeners ────────────────────────────────────────────
const addProductForm = document.getElementById('addProductForm');
if (addProductForm) addProductForm.addEventListener('submit', addProduct);

const editProductForm = document.getElementById('editProductForm');
if (editProductForm) editProductForm.addEventListener('submit', updateProduct);

const closeModalBtn = document.querySelector('.close-modal');
if (closeModalBtn) {
  closeModalBtn.onclick = () => {
    const modal = document.getElementById('editModal');
    if (modal) modal.style.display = 'none';
  };
}

const editModal = document.getElementById('editModal');
if (editModal) {
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) editModal.style.display = 'none';
  });
}

const productModalClose = document.querySelector('.product-modal-close');
if (productModalClose) {
  productModalClose.onclick = () => closeProductModal();
}

const productModal = document.getElementById('productModal');
if (productModal) {
  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeProductModal();
  });
}

// ============================================================
// USERS MANAGEMENT
// ============================================================

// ── Load All Users (Admin Only) ───────────────────────────────
async function loadAllUsers() {
  const container = document.getElementById('usersTableBody');
  if (!container) return;

  const { data: users, error } = await supabase
    .from('users')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    container.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#fca5a5;">Error loading users.</td></tr>';
    return;
  }

  if (!users || users.length === 0) {
    container.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#5a5448;">No users registered yet.</td></tr>';
    return;
  }

  // Update stats
  const statsDiv = document.getElementById('userStats');
  if (statsDiv) {
    statsDiv.innerHTML = `<span class="user-count"><i class="fas fa-users"></i> Total Users: ${users.length}</span>`;
  }

  container.innerHTML = users.map(user => `
    <tr>
      <td>${user.id}</td>
      <td><i class="fas fa-user-circle"></i> ${escapeHtml(user.name)}</td>
      <td><i class="fas fa-envelope"></i> ${escapeHtml(user.email)}</td>
      <td><i class="fas fa-phone"></i> ${escapeHtml(user.mobile || 'N/A')}</td>
      <td><i class="fas fa-calendar"></i> ${new Date(user.created_at).toLocaleDateString() || 'N/A'}</td>
    </tr>
  `).join('');
}

// ============================================================
// PRODUCT ORDER MANAGEMENT
// ============================================================

let currentProducts = [];
let currentSort = 'order_asc';

// ── Update renderProductCard to include order and show status ──
function renderProductCard(p, i = 0) {
  const imgSrc = p.image_url || 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400';
  const shortDesc = (p.description || '').substring(0, 80);
  const badgeHTML = getBadgeHTML(p.badge);
  const badgeClass = getBadgeClass(p.badge);
  const discount = getDiscountPercent(p.mrp, p.price);
  const showStatus = p.show !== false;
  
  return `
    <div class="product-card" data-product='${JSON.stringify(p)}' onclick="openProductModal(${p.id})" style="animation-delay:${i * 0.07}s; cursor:pointer; ${!showStatus ? 'opacity:0.6;' : ''}">
      <div class="product-image-wrap">
        <img
          src="${escapeHtml(imgSrc)}"
          alt="${escapeHtml(p.name)}"
          class="product-image"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1541643600914-78b084683702?w=400'"
        />
        ${badgeHTML ? `<div class="product-badge ${badgeClass}">${badgeHTML}</div>` : ''}
        ${discount ? `<div class="product-discount-badge">-${discount}%</div>` : ''}
        ${!showStatus ? `<div class="product-hidden-badge"><i class="fas fa-eye-slash"></i> Hidden</div>` : ''}
      </div>
      <div class="product-info">
        <h3 class="product-name">${escapeHtml(p.name)}</h3>
        <p class="product-description">${escapeHtml(shortDesc)}${(p.description || '').length > 80 ? '...' : ''}</p>
        <div class="product-price-row">
          <p class="product-price">${formatPrice(p.price)}</p>
          ${p.mrp && p.mrp > p.price ? `<span class="product-mrp"><strike>${formatPrice(p.mrp)}</strike></span>` : ''}
        </div>
        <div class="product-card-hint">
          <i class="fas fa-eye"></i> Click to view details
        </div>
      </div>
    </div>`;
}

// ── Load Featured Products with Order and Show Filter ─────────
async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('show', true)
    .order('display_order', { ascending: true, nullsFirst: false })
    .limit(4);

  if (error) {
    container.innerHTML = '<p style="text-align:center;color:#5a5448;">Error loading products.</p>';
    return;
  }

  if (!products || products.length === 0) {
    container.innerHTML = `
      <div class="loading-spinner" style="grid-column:1/-1;">
        <i class="fas fa-wind"></i> No fragrances yet. Check back soon!
      </div>`;
    return;
  }

  container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
}

// ── Load All Products with Order and Show Filter ──────────────
async function loadAllProducts() {
  const container = document.getElementById('all-products');
  if (!container) return;

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('show', true)
    .order('display_order', { ascending: true, nullsFirst: false });

  if (error) {
    container.innerHTML = '<p style="text-align:center;color:#5a5448;">Error loading products.</p>';
    return;
  }

  if (!products || products.length === 0) {
    container.innerHTML = `
      <div class="loading-spinner" style="grid-column:1/-1;">
        <i class="fas fa-wind"></i> No fragrances available yet.
      </div>`;
    return;
  }

  container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
}

// ── Load Admin Products with Sorting ──────────────────────────
async function loadAdminProducts(sortBy = null) {
  const container = document.getElementById('adminProductsGrid');
  if (!container) return;

  const sortValue = sortBy || document.getElementById('productSortOrder')?.value || 'order_asc';
  currentSort = sortValue;

  let orderColumn = 'display_order';
  let ascending = true;

  switch(sortValue) {
    case 'order_asc':
      orderColumn = 'display_order';
      ascending = true;
      break;
    case 'order_desc':
      orderColumn = 'display_order';
      ascending = false;
      break;
    case 'name_asc':
      orderColumn = 'name';
      ascending = true;
      break;
    case 'name_desc':
      orderColumn = 'name';
      ascending = false;
      break;
    case 'price_asc':
      orderColumn = 'price';
      ascending = true;
      break;
    case 'price_desc':
      orderColumn = 'price';
      ascending = false;
      break;
    case 'id_desc':
      orderColumn = 'id';
      ascending = false;
      break;
    case 'id_asc':
      orderColumn = 'id';
      ascending = true;
      break;
    default:
      orderColumn = 'display_order';
      ascending = true;
  }

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order(orderColumn, { ascending: ascending, nullsFirst: false });

  if (error) {
    container.innerHTML = '<p style="color:#fca5a5;">Error loading products.</p>';
    return;
  }

  currentProducts = products || [];

  if (!products || products.length === 0) {
    container.innerHTML = '<p style="color:#5a5448;grid-column:1/-1;">No products yet. Add your first one above!</p>';
    return;
  }

  container.innerHTML = products.map(p => {
    const shortDesc = (p.description || '').substring(0, 80);
    const badgeText = p.badge === 'premium' ? '⭐ Premium' : p.badge === 'new' ? '🆕 New' : p.badge === 'top' ? '🔥 Top' : 'None';
    const showStatus = p.show !== false;
    return `
    <div class="admin-product-card ${!showStatus ? 'hidden-product' : ''}">
      <img
        src="${escapeHtml(p.image_url || '')}"
        alt="${escapeHtml(p.name)}"
        onerror="this.src='https://images.unsplash.com/photo-1541643600914-78b084683702?w=400'"
      />
      <div class="admin-product-info">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="admin-price">${formatPrice(p.price)}</p>
        ${p.mrp ? `<p class="admin-mrp">MRP: ${formatPrice(p.mrp)}</p>` : ''}
        <p class="admin-badge">Badge: ${badgeText}</p>
        <p class="admin-order">Order: ${p.display_order || 'Not set'}</p>
        <p class="admin-status">Status: ${showStatus ? '<span style="color:#22c55e;">✓ Visible</span>' : '<span style="color:#fca5a5;">⊙ Hidden</span>'}</p>
        <p class="admin-desc">${escapeHtml(shortDesc)}${(p.description || '').length > 80 ? '…' : ''}</p>
      </div>
      <div class="admin-actions">
        <button onclick="openEditModal(${p.id})" class="edit-btn">
          <i class="fas fa-edit"></i> Edit
        </button>
        <button onclick="deleteProduct(${p.id})" class="delete-btn">
          <i class="fas fa-trash"></i> Delete
        </button>
      </div>
    </div>`;
  }).join('');
}

// ── Reorder Products Function ─────────────────────────────────
function reorderProducts() {
  const sortValue = document.getElementById('productSortOrder').value;
  loadAdminProducts(sortValue);
  showToast('Products reordered!', 'success');
}

// ── Add Product (Updated with order and show fields) ──────────
async function addProduct(event) {
  event.preventDefault();
  const btn = event.submitter || document.querySelector('#addProductForm .admin-submit-btn');

  const name        = document.getElementById('productName').value.trim();
  const price       = parseFloat(document.getElementById('productPrice').value);
  const mrp         = document.getElementById('productMrp').value ? parseFloat(document.getElementById('productMrp').value) : null;
  const badge       = document.getElementById('productBadge').value;
  const display_order = document.getElementById('productOrder').value ? parseInt(document.getElementById('productOrder').value) : null;
  const show        = document.getElementById('productShow').checked;
  const description = document.getElementById('productDescription').value.trim();
  const image_url   = document.getElementById('productImage').value.trim();

  if (!name || isNaN(price) || !description) {
    return showToast('Please fill all required fields.', 'error');
  }

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding…'; }

  const { error } = await supabase
    .from('products')
    .insert([{ name, price, mrp, badge, display_order, show, description, image_url }]);

  if (error) {
    showToast('Error adding product: ' + error.message, 'error');
  } else {
    showToast('Product added successfully!');
    document.getElementById('addProductForm').reset();
    loadAdminProducts(currentSort);
  }

  if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Add Product'; }
}

// ── Open Edit Modal (Updated with order and show) ─────────────
function openEditModal(id) {
  const modal = document.getElementById('editModal');
  if (!modal) return;
  modal.style.display = 'flex';

  supabase.from('products').select('*').eq('id', id).single().then(({ data, error }) => {
    if (error || !data) return showToast('Error loading product.', 'error');
    document.getElementById('editId').value          = data.id;
    document.getElementById('editName').value        = data.name;
    document.getElementById('editPrice').value       = data.price;
    document.getElementById('editMrp').value         = data.mrp || '';
    document.getElementById('editBadge').value       = data.badge || 'none';
    document.getElementById('editOrder').value       = data.display_order || '';
    document.getElementById('editShow').checked      = data.show !== false;
    document.getElementById('editDescription').value = data.description || '';
    document.getElementById('editImage').value       = data.image_url || '';
  });
}

// ── Update Product (Updated with order and show) ──────────────
async function updateProduct(event) {
  event.preventDefault();
  const btn = event.submitter || document.querySelector('#editProductForm .admin-submit-btn');

  const id          = document.getElementById('editId').value;
  const name        = document.getElementById('editName').value.trim();
  const price       = parseFloat(document.getElementById('editPrice').value);
  const mrp         = document.getElementById('editMrp').value ? parseFloat(document.getElementById('editMrp').value) : null;
  const badge       = document.getElementById('editBadge').value;
  const display_order = document.getElementById('editOrder').value ? parseInt(document.getElementById('editOrder').value) : null;
  const show        = document.getElementById('editShow').checked;
  const description = document.getElementById('editDescription').value.trim();
  const image_url   = document.getElementById('editImage').value.trim();

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating…'; }

  const { error } = await supabase
    .from('products')
    .update({ name, price, mrp, badge, display_order, show, description, image_url })
    .eq('id', id);

  if (error) {
    showToast('Error updating product.', 'error');
  } else {
    showToast('Product updated!');
    document.getElementById('editModal').style.display = 'none';
    loadAdminProducts(currentSort);
  }

  if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Update Product'; }
}
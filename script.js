// ============================================================
// script.js — Azlaan Fragrances · Complete Fixed Version
// ============================================================

// ── WhatsApp number (change this!) ───────────────────────────
const WA_NUMBER = '919238516041';

// Global variables
let currentProductImages = [];
let currentImageIndex = 0;
let currentProduct = null;
let selectedSize = null;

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

// ── Email validation (detect fake/temporary emails) ───────────
async function isEmailValid(email) {
  const domain = email.split('@')[1].toLowerCase();
  const { data, error } = await supabase
    .from('blocked_emails')
    .select('email_domain')
    .eq('email_domain', domain)
    .single();
  
  if (data) return false;
  
  const fakePatterns = [
    /^test\d*@/,
    /^user\d*@/,
    /^fake\d*@/,
    /^temp\d*@/,
    /^mail\d*@/,
    /^\d+@/
  ];
  
  for (const pattern of fakePatterns) {
    if (pattern.test(email)) return false;
  }
  
  return true;
}

// ── Mobile number validation ──────────────────────────────────
function isValidMobile(mobile) {
  const mobileStr = String(mobile);
  return /^\d{10,15}$/.test(mobileStr) && mobileStr.length >= 10;
}

// ── Auth state ────────────────────────────────────────────────
function checkAuth() {
  const raw = localStorage.getItem('azlaan_user');
  const authNav = document.getElementById('auth-nav');
  const signupNav = document.getElementById('signup-nav');
  const logoutNav = document.getElementById('logout-nav');
  const adminNav = document.getElementById('admin-nav');
  const userNameNav = document.getElementById('user-name-nav');

  if (raw) {
    const user = JSON.parse(raw);
    if (authNav) authNav.style.display = 'none';
    if (signupNav) signupNav.style.display = 'none';
    if (logoutNav) logoutNav.style.display = 'block';
    if (userNameNav) {
      userNameNav.style.display = 'block';
      userNameNav.innerHTML = `<i class="fas fa-user"></i> ${user.name}`;
    }
    if (user.email === 'mohdhassanraza55@gmail.com' && adminNav) {
      adminNav.style.display = 'block';
    }
    return user;
  } else {
    if (authNav) authNav.style.display = 'block';
    if (signupNav) signupNav.style.display = 'block';
    if (logoutNav) logoutNav.style.display = 'none';
    if (adminNav) adminNav.style.display = 'none';
    if (userNameNav) userNameNav.style.display = 'none';
    return null;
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
  if (!price || price === 0) return '₹0';
  return '₹' + Number(price).toLocaleString('en-IN');
}

// ── Get all product images array ──────────────────────────────
function getProductImages(product) {
  const images = [];
  if (product.image_url) images.push(product.image_url);
  if (product.image_url2) images.push(product.image_url2);
  if (product.image_url3) images.push(product.image_url3);
  if (product.image_url4) images.push(product.image_url4);
  if (product.image_url5) images.push(product.image_url5);
  return images.length > 0 ? images : ['https://images.unsplash.com/photo-1541643600914-78b084683702?w=400'];
}

// ── Get Badge HTML ────────────────────────────────────────────
function getBadgeHTML(badgeType) {
  switch(badgeType) {
    case 'premium': return '<i class="fas fa-crown"></i> Premium';
    case 'new': return '<i class="fas fa-star"></i> New Arrival';
    case 'top': return '<i class="fas fa-fire"></i> Top Selling';
    default: return '';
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

// ── Country Selector Functions ────────────────────────────────
const countries = [
  { code: '+91', name: 'India', flag: 'in' },
  { code: '+1', name: 'United States', flag: 'us' },
  { code: '+44', name: 'United Kingdom', flag: 'gb' },
  { code: '+61', name: 'Australia', flag: 'au' },
  { code: '+1', name: 'Canada', flag: 'ca' },
  { code: '+49', name: 'Germany', flag: 'de' },
  { code: '+33', name: 'France', flag: 'fr' },
  { code: '+81', name: 'Japan', flag: 'jp' },
  { code: '+86', name: 'China', flag: 'cn' },
  { code: '+7', name: 'Russia', flag: 'ru' },
  { code: '+55', name: 'Brazil', flag: 'br' },
  { code: '+20', name: 'Egypt', flag: 'eg' },
  { code: '+966', name: 'Saudi Arabia', flag: 'sa' },
  { code: '+971', name: 'UAE', flag: 'ae' },
  { code: '+92', name: 'Pakistan', flag: 'pk' },
  { code: '+880', name: 'Bangladesh', flag: 'bd' },
  { code: '+94', name: 'Sri Lanka', flag: 'lk' },
  { code: '+977', name: 'Nepal', flag: 'np' },
  { code: '+60', name: 'Malaysia', flag: 'my' },
  { code: '+65', name: 'Singapore', flag: 'sg' }
];

function initCountrySelector() {
  const selector = document.getElementById('countrySelector');
  if (!selector) return;
  
  const dropdown = document.getElementById('countryDropdown');
  const selected = document.getElementById('selectedCountry');
  const search = document.getElementById('countrySearch');
  const list = document.getElementById('countryList');
  
  function renderCountries(filter = '') {
    const filtered = countries.filter(c => 
      c.name.toLowerCase().includes(filter.toLowerCase()) || 
      c.code.includes(filter)
    );
    list.innerHTML = filtered.map(c => `
      <div class="country-item" data-code="${c.code}" data-name="${c.name}" data-flag="${c.flag}">
        <img src="https://flagcdn.com/w40/${c.flag}.png" alt="${c.name}">
        <span class="country-name">${c.name}</span>
        <span class="country-code">${c.code}</span>
      </div>
    `).join('');
    
    document.querySelectorAll('.country-item').forEach(item => {
      item.addEventListener('click', () => {
        const code = item.dataset.code;
        const name = item.dataset.name;
        const flag = item.dataset.flag;
        selected.innerHTML = `
          <img src="https://flagcdn.com/w40/${flag}.png" alt="${name}" class="country-flag">
          <span>${code}</span>
          <i class="fas fa-chevron-down"></i>
        `;
        dropdown.classList.remove('show');
        selector.classList.remove('open');
      });
    });
  }
  
  renderCountries();
  
  selected.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('show');
    selector.classList.toggle('open');
    if (dropdown.classList.contains('show') && search) {
      search.focus();
    }
  });
  
  if (search) {
    search.addEventListener('input', (e) => {
      renderCountries(e.target.value);
    });
  }
  
  document.addEventListener('click', () => {
    dropdown.classList.remove('show');
    selector.classList.remove('open');
  });
  
  if (dropdown) {
    dropdown.addEventListener('click', (e) => e.stopPropagation());
  }
}

// ============================================================
// SIGNUP
// ============================================================
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const mobile = document.getElementById('signupMobile').value.trim();
    const password = document.getElementById('signupPassword').value;
    const btn = document.getElementById('signup-submit-btn');
    
    const selectedCodeElem = document.querySelector('#selectedCountry span');
    const selectedCode = selectedCodeElem ? selectedCodeElem.textContent : '+91';
    const fullMobile = selectedCode + mobile;

    if (!name || !email || !mobile || !password) {
      return showAlert('error', 'Please fill in all fields.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showAlert('error', 'Please enter a valid email address.');
    }
    
    const isValidEmail = await isEmailValid(email);
    if (!isValidEmail) {
      return showAlert('error', 'Please use a valid email address. Temporary/fake emails are not allowed.');
    }
    
    if (!isValidMobile(mobile)) {
      return showAlert('error', 'Please enter a valid mobile number (10-15 digits).');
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
        .or(`email.eq.${email},mobile.eq.${fullMobile}`);

      if (existing && existing.length > 0) {
        const dup = existing[0];
        const msg = dup.email === email
          ? 'Email already registered! Please login.'
          : 'Mobile number already registered!';
        return showAlert('error', msg);
      }

      const { error } = await supabase
        .from('users')
        .insert([{ 
          name, 
          email, 
          mobile: fullMobile, 
          password,
          country_code: selectedCode,
          email_verified: true,
          mobile_verified: true
        }]);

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
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('login-submit-btn');

    if (!identifier || !password) {
      return showAlert('error', 'Please fill in all fields.');
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in…';

    try {
      let query = '';
      if (identifier.includes('@')) {
        query = `email.eq.${identifier}`;
      } else {
        const { data: withCode } = await supabase
          .from('users')
          .select('*')
          .eq('mobile', `+91${identifier}`);
        if (withCode && withCode.length > 0) {
          const user = withCode[0];
          if (user.password === password) {
            localStorage.setItem('azlaan_user', JSON.stringify({
              id: user.id, name: user.name, email: user.email, mobile: user.mobile
            }));
            showAlert('success', `Welcome back, ${user.name}!`);
            showToast(`Welcome back, ${user.name}!`);
            setTimeout(() => window.location.href = 'index.html', 900);
            return;
          }
        }
        query = `mobile.eq.${identifier}`;
      }
      
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .or(query);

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
// PRODUCT MODAL FUNCTIONS (Must be defined before renderProductCard)
// ============================================================
function getAvailableSizes(product) {
  const sizes = [];
  
  if (product.product_type === 'perfume') {
    if (product.size_price_20ml) sizes.push({ size: '20ml', price: parseFloat(product.size_price_20ml) });
    if (product.size_price_50ml) sizes.push({ size: '50ml', price: parseFloat(product.size_price_50ml) });
    if (product.size_price_100ml) sizes.push({ size: '100ml', price: parseFloat(product.size_price_100ml) });
  } else if (product.product_type === 'attar') {
    if (product.size_price_3ml) sizes.push({ size: '3ml', price: parseFloat(product.size_price_3ml) });
    if (product.size_price_6ml) sizes.push({ size: '6ml', price: parseFloat(product.size_price_6ml) });
    if (product.size_price_12ml) sizes.push({ size: '12ml', price: parseFloat(product.size_price_12ml) });
  } else if (product.product_type === 'other') {
    if (product.custom_size && product.custom_price) {
      sizes.push({ size: product.custom_size, price: parseFloat(product.custom_price) });
    }
  }
  
  return sizes;
}

function selectSize(size, price) {
  selectedSize = { size, price };
  const selectedSizeDisplay = document.getElementById('selectedSizeDisplay');
  const modalPrice = document.getElementById('modalPrice');
  
  if (selectedSizeDisplay) {
    selectedSizeDisplay.textContent = `Selected: ${size} - ${formatPrice(price)}`;
    selectedSizeDisplay.style.display = 'block';
  }
  if (modalPrice) {
    modalPrice.textContent = formatPrice(price);
    modalPrice.style.display = 'block';
  }
  
  document.querySelectorAll('.size-option').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-size') === size) {
      btn.classList.add('active');
    }
  });
}

async function orderOnWhatsApp() {
  const user = checkAuth();
  
  if (!user) {
    showToast('Please login/signup first to place an order!', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }
  
  if (!currentProduct) {
    showToast('Product not found!', 'error');
    return;
  }
  
  let price = currentProduct.price;
  let sizeText = '';
  
  if (selectedSize) {
    price = selectedSize.price;
    sizeText = ` (${selectedSize.size})`;
  }
  
  const message = `Hi! I want to order ${currentProduct.name}${sizeText} - ${formatPrice(price)}`;
  const waText = encodeURIComponent(message);
  window.open(`https://wa.me/${WA_NUMBER}?text=${waText}`, '_blank');
}

function changeModalImage(direction) {
  if (currentProductImages.length <= 1) return;
  
  currentImageIndex = (currentImageIndex + direction + currentProductImages.length) % currentProductImages.length;
  const modalImage = document.getElementById('modalImage');
  if (modalImage) modalImage.src = currentProductImages[currentImageIndex];
  
  const thumbnails = document.querySelectorAll('.thumbnail');
  thumbnails.forEach((thumb, idx) => {
    if (idx === currentImageIndex) {
      thumb.classList.add('active');
    } else {
      thumb.classList.remove('active');
    }
  });
}

function setModalImage(index) {
  currentImageIndex = index;
  const modalImage = document.getElementById('modalImage');
  if (modalImage) modalImage.src = currentProductImages[currentImageIndex];
  
  const thumbnails = document.querySelectorAll('.thumbnail');
  thumbnails.forEach((thumb, idx) => {
    if (idx === currentImageIndex) {
      thumb.classList.add('active');
    } else {
      thumb.classList.remove('active');
    }
  });
}

function closeProductModal() {
  const modal = document.getElementById('productModal');
  if (modal) modal.style.display = 'none';
  selectedSize = null;
  currentProduct = null;
}

// ============================================================
// PRODUCT MODAL FUNCTIONS (Updated to show size-wise prices)
// ============================================================

function getAvailableSizes(product) {
  const sizes = [];
  
  if (product.product_type === 'perfume') {
    if (product.size_price_20ml && product.size_price_20ml > 0) {
      sizes.push({ size: '20ml', price: parseFloat(product.size_price_20ml) });
    }
    if (product.size_price_50ml && product.size_price_50ml > 0) {
      sizes.push({ size: '50ml', price: parseFloat(product.size_price_50ml) });
    }
    if (product.size_price_100ml && product.size_price_100ml > 0) {
      sizes.push({ size: '100ml', price: parseFloat(product.size_price_100ml) });
    }
  } else if (product.product_type === 'attar') {
    if (product.size_price_3ml && product.size_price_3ml > 0) {
      sizes.push({ size: '3ml', price: parseFloat(product.size_price_3ml) });
    }
    if (product.size_price_6ml && product.size_price_6ml > 0) {
      sizes.push({ size: '6ml', price: parseFloat(product.size_price_6ml) });
    }
    if (product.size_price_12ml && product.size_price_12ml > 0) {
      sizes.push({ size: '12ml', price: parseFloat(product.size_price_12ml) });
    }
  } else if (product.product_type === 'other') {
    if (product.custom_size && product.custom_price && product.custom_price > 0) {
      sizes.push({ size: product.custom_size, price: parseFloat(product.custom_price) });
    }
  }
  
  return sizes;
}

function selectSize(size, price) {
  selectedSize = { size, price };
  const selectedSizeDisplay = document.getElementById('selectedSizeDisplay');
  const modalPrice = document.getElementById('modalPrice');
  const modalMrp = document.getElementById('modalMrp');
  const modalDiscount = document.getElementById('modalDiscount');
  
  if (selectedSizeDisplay) {
    selectedSizeDisplay.textContent = `✓ Selected: ${size} - ${formatPrice(price)}`;
    selectedSizeDisplay.style.display = 'block';
  }
  if (modalPrice) {
    modalPrice.textContent = formatPrice(price);
    modalPrice.style.display = 'block';
  }
  
  // Hide MRP and discount when size is selected (optional)
  if (modalMrp) modalMrp.style.display = 'none';
  if (modalDiscount) modalDiscount.style.display = 'none';
  
  // Update active state on size buttons
  document.querySelectorAll('.size-option').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-size') === size) {
      btn.classList.add('active');
    }
  });
}

async function openProductModal(productId) {
  console.log('Opening product modal for ID:', productId);
  
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .single();

  if (error || !product) {
    console.error('Error loading product:', error);
    showToast('Error loading product details.', 'error');
    return;
  }

  console.log('Product loaded:', product.name);
  console.log('Product type:', product.product_type);
  console.log('Size prices:', {
    size_price_20ml: product.size_price_20ml,
    size_price_50ml: product.size_price_50ml,
    size_price_100ml: product.size_price_100ml,
    size_price_3ml: product.size_price_3ml,
    size_price_6ml: product.size_price_6ml,
    size_price_12ml: product.size_price_12ml
  });

  currentProduct = product;
  currentProductImages = getProductImages(product);
  currentImageIndex = 0;
  selectedSize = null;

  const modal = document.getElementById('productModal');
  const modalName = document.getElementById('modalName');
  const modalPrice = document.getElementById('modalPrice');
  const modalMrp = document.getElementById('modalMrp');
  const modalDiscount = document.getElementById('modalDiscount');
  const modalDescription = document.getElementById('modalDescription');
  const modalImage = document.getElementById('modalImage');
  const modalWhatsappBtn = document.getElementById('modalWhatsappBtn');
  const modalBadge = document.getElementById('modalBadge');
  const modalThumbnails = document.getElementById('modalThumbnails');
  const sizeSelector = document.getElementById('sizeSelector');
  const selectedSizeDisplay = document.getElementById('selectedSizeDisplay');
  const productTypeDisplay = document.getElementById('productTypeDisplay');
  const availableSizesDisplay = document.getElementById('availableSizesDisplay');

  const badgeHTML = getBadgeHTML(product.badge);
  const discount = getDiscountPercent(product.mrp, product.price);
  const availableSizes = getAvailableSizes(product);
  
  // Get product type text
  let typeText = '';
  let typeIcon = '';
  switch(product.product_type) {
    case 'perfume':
      typeText = 'Perfume';
      typeIcon = '<i class="fas fa-spray-can"></i>';
      break;
    case 'attar':
      typeText = 'Attar';
      typeIcon = '<i class="fas fa-oil-can"></i>';
      break;
    case 'other':
      typeText = 'Other';
      typeIcon = '<i class="fas fa-cube"></i>';
      break;
    default:
      typeText = 'Product';
      typeIcon = '<i class="fas fa-tag"></i>';
  }
  
  if (productTypeDisplay) {
    productTypeDisplay.innerHTML = `${typeIcon} ${typeText}`;
  }
  
  if (availableSizesDisplay && availableSizes.length > 0) {
    const sizeList = availableSizes.map(s => s.size).join(' • ');
    availableSizesDisplay.innerHTML = `<i class="fas fa-arrows-alt-h"></i> Available: ${sizeList}`;
    availableSizesDisplay.style.display = 'flex';
  } else if (availableSizesDisplay) {
    availableSizesDisplay.style.display = 'none';
  }

  if (modalName) modalName.textContent = product.name;
  
  // Show available sizes with prices
  if (sizeSelector) {
    if (availableSizes.length > 0) {
      sizeSelector.style.display = 'flex';
      sizeSelector.innerHTML = availableSizes.map(s => `
        <button class="size-option" data-size="${s.size}" data-price="${s.price}" onclick="selectSize('${s.size}', ${s.price})">
          ${s.size} - ${formatPrice(s.price)}
        </button>
      `).join('');
    } else {
      sizeSelector.style.display = 'none';
      if (modalPrice) {
        modalPrice.textContent = formatPrice(product.price);
        modalPrice.style.display = 'block';
      }
    }
  }
  
  if (selectedSizeDisplay) selectedSizeDisplay.style.display = 'none';
  
  // Show MRP and discount (only if no size selected yet)
  if (product.mrp && product.mrp > product.price) {
    if (modalMrp) {
      modalMrp.innerHTML = `<strike>${formatPrice(product.mrp)}</strike>`;
      modalMrp.style.display = 'inline';
    }
    if (modalDiscount && discount) {
      modalDiscount.textContent = `Save ${discount}%`;
      modalDiscount.style.display = 'inline';
    } else if (modalDiscount) {
      modalDiscount.style.display = 'none';
    }
  } else {
    if (modalMrp) modalMrp.style.display = 'none';
    if (modalDiscount) modalDiscount.style.display = 'none';
  }
  
  if (modalBadge) {
    if (badgeHTML) {
      modalBadge.innerHTML = badgeHTML;
      modalBadge.style.display = 'flex';
      modalBadge.className = `product-modal-badge ${getBadgeClass(product.badge)}`;
    } else {
      modalBadge.style.display = 'none';
    }
  }
  
  if (modalDescription) {
    modalDescription.textContent = product.description || 'No description available. This premium fragrance is crafted with the finest ingredients to provide an unforgettable experience.';
  }
  if (modalImage) {
    modalImage.src = currentProductImages[0];
    modalImage.alt = product.name;
  }
  if (modalWhatsappBtn) {
    modalWhatsappBtn.onclick = (e) => {
      e.preventDefault();
      orderOnWhatsApp();
    };
  }

  // Generate thumbnails
  if (modalThumbnails) {
    if (currentProductImages.length > 1) {
      modalThumbnails.innerHTML = currentProductImages.map((img, idx) => `
        <div class="thumbnail ${idx === 0 ? 'active' : ''}" onclick="setModalImage(${idx})">
          <img src="${img}" alt="Thumbnail ${idx + 1}">
        </div>
      `).join('');
      modalThumbnails.style.display = 'flex';
    } else {
      modalThumbnails.style.display = 'none';
    }
  }

  if (modal) modal.style.display = 'flex';
}

async function orderOnWhatsApp() {
  const user = checkAuth();
  
  if (!user) {
    showToast('Please login/signup first to place an order!', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }
  
  if (!currentProduct) {
    showToast('Product not found!', 'error');
    return;
  }
  
  let price = currentProduct.price;
  let sizeText = '';
  
  if (selectedSize) {
    price = selectedSize.price;
    sizeText = ` (${selectedSize.size})`;
  }
  
  const message = `Hi! I want to order ${currentProduct.name}${sizeText} - ${formatPrice(price)}`;
  const waText = encodeURIComponent(message);
  window.open(`https://wa.me/${WA_NUMBER}?text=${waText}`, '_blank');
}

// ============================================================
// RENDER PRODUCT CARD
// ============================================================
// ── Get product type display text ─────────────────────────────
function getProductTypeDisplay(type) {
  switch(type) {
    case 'perfume': return '<i class="fas fa-spray-can"></i> Perfume';
    case 'attar': return '<i class="fas fa-oil-can"></i> Attar';
    case 'other': return '<i class="fas fa-cube"></i> Other';
    default: return '<i class="fas fa-tag"></i> Product';
  }
}

// ── Get available sizes summary for card ──────────────────────
function getSizeSummary(product) {
  const sizes = [];
  
  if (product.product_type === 'perfume') {
    if (product.size_price_20ml) sizes.push('20ml');
    if (product.size_price_50ml) sizes.push('50ml');
    if (product.size_price_100ml) sizes.push('100ml');
  } else if (product.product_type === 'attar') {
    if (product.size_price_3ml) sizes.push('3ml');
    if (product.size_price_6ml) sizes.push('6ml');
    if (product.size_price_12ml) sizes.push('12ml');
  } else if (product.product_type === 'other') {
    if (product.custom_size) sizes.push(product.custom_size);
  }
  
  return sizes.length > 0 ? sizes.join(' • ') : 'Standard';
}

function renderProductCard(p, i = 0) {
  const imgSrc = p.image_url || 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400';
  const shortDesc = (p.description || '').substring(0, 80);
  const badgeHTML = getBadgeHTML(p.badge);
  const badgeClass = getBadgeClass(p.badge);
  const discount = getDiscountPercent(p.mrp, p.price);
  const showStatus = p.show !== false;
  const productTypeDisplay = getProductTypeDisplay(p.product_type);
  const sizeSummary = getSizeSummary(p);
  
  return `
    <div class="product-card" data-product-id="${p.id}" style="animation-delay:${i * 0.07}s; ${!showStatus ? 'opacity:0.6;' : ''}">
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
        <div class="product-type-badge">${productTypeDisplay}</div>
      </div>
      <div class="product-info">
        <h3 class="product-name">${escapeHtml(p.name)}</h3>
        <div class="product-meta-info">
          <span class="product-type-label">${productTypeDisplay}</span>
          <span class="product-sizes-label"><i class="fas fa-arrows-alt-h"></i> ${escapeHtml(sizeSummary)}</span>
        </div>
        <p class="product-description">${escapeHtml(shortDesc)}${(p.description || '').length > 80 ? '...' : ''}</p>
        <div class="product-price-row">
          <p class="product-price">${formatPrice(p.price)}</p>
          ${p.mrp && p.mrp > p.price ? `<span class="product-mrp"><strike>${formatPrice(p.mrp)}</strike></span>` : ''}
        </div>
        <div class="product-card-hint">
          <i class="fas fa-eye"></i> Click to view details & sizes
        </div>
      </div>
    </div>`;
}

// Attach click event listeners to product cards after rendering
function attachProductCardListeners() {
  document.querySelectorAll('.product-card').forEach(card => {
    card.removeEventListener('click', handleProductCardClick);
    card.addEventListener('click', handleProductCardClick);
  });
}

function handleProductCardClick(e) {
  const productId = this.getAttribute('data-product-id');
  if (productId) {
    openProductModal(parseInt(productId));
  }
}

// ============================================================
// CATEGORY PRODUCTS LOADING
// ============================================================
async function loadCategoryProducts() {
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('show', true)
    .order('display_order', { ascending: true, nullsFirst: false });

  if (error) {
    console.error('Error loading products:', error);
    return;
  }

  if (!products || products.length === 0) {
    const emptyMessage = '<div class="loading-spinner" style="grid-column:1/-1;"><i class="fas fa-wind"></i> No fragrances available yet.</div>';
    const sections = ['new-arrivals-products', 'top-selling-products', 'premium-products', 'normal-products'];
    sections.forEach(section => {
      const el = document.getElementById(section);
      if (el) el.innerHTML = emptyMessage;
    });
    return;
  }

  const newArrivals = products.filter(p => p.badge === 'new');
  const topSelling = products.filter(p => p.badge === 'top');
  const premium = products.filter(p => p.badge === 'premium');
  const normal = products.filter(p => !p.badge || p.badge === 'none');

  const newArrivalsEl = document.getElementById('new-arrivals-products');
  const topSellingEl = document.getElementById('top-selling-products');
  const premiumEl = document.getElementById('premium-products');
  const normalEl = document.getElementById('normal-products');

  if (newArrivalsEl) {
    newArrivalsEl.innerHTML = newArrivals.length > 0 ? newArrivals.map((p, i) => renderProductCard(p, i)).join('') : 
      '<div class="empty-section"><i class="fas fa-box-open"></i><p>No new arrivals yet</p></div>';
  }
  
  if (topSellingEl) {
    topSellingEl.innerHTML = topSelling.length > 0 ? topSelling.map((p, i) => renderProductCard(p, i)).join('') : 
      '<div class="empty-section"><i class="fas fa-chart-line"></i><p>No top selling products yet</p></div>';
  }
  
  if (premiumEl) {
    premiumEl.innerHTML = premium.length > 0 ? premium.map((p, i) => renderProductCard(p, i)).join('') : 
      '<div class="empty-section"><i class="fas fa-crown"></i><p>No premium products yet</p></div>';
  }
  
  if (normalEl) {
    normalEl.innerHTML = normal.length > 0 ? normal.map((p, i) => renderProductCard(p, i)).join('') : 
      '<div class="empty-section"><i class="fas fa-gem"></i><p>No products available</p></div>';
  }
  
  // Attach click listeners after rendering
  attachProductCardListeners();
}

// ============================================================
// FEATURED PRODUCTS (Home page)
// ============================================================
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
    container.innerHTML = `<div class="loading-spinner" style="grid-column:1/-1;"><i class="fas fa-wind"></i> No fragrances yet. Check back soon!</div>`;
    return;
  }

  container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
  attachProductCardListeners();
}

// ============================================================
// ADMIN — Load products grid with sorting
// ============================================================
let currentProducts = [];
let currentSort = 'order_asc';

async function loadAdminProducts(sortBy = null) {
  const container = document.getElementById('adminProductsGrid');
  if (!container) return;

  const sortValue = sortBy || document.getElementById('productSortOrder')?.value || 'order_asc';
  currentSort = sortValue;

  let orderColumn = 'display_order';
  let ascending = true;

  switch(sortValue) {
    case 'order_asc': orderColumn = 'display_order'; ascending = true; break;
    case 'order_desc': orderColumn = 'display_order'; ascending = false; break;
    case 'name_asc': orderColumn = 'name'; ascending = true; break;
    case 'name_desc': orderColumn = 'name'; ascending = false; break;
    case 'price_asc': orderColumn = 'price'; ascending = true; break;
    case 'price_desc': orderColumn = 'price'; ascending = false; break;
    case 'id_desc': orderColumn = 'id'; ascending = false; break;
    case 'id_asc': orderColumn = 'id'; ascending = true; break;
    default: orderColumn = 'display_order'; ascending = true;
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
    const typeText = p.product_type === 'perfume' ? 'Perfume' : p.product_type === 'attar' ? 'Attar' : 'Other';
    return `
    <div class="admin-product-card ${!showStatus ? 'hidden-product' : ''}">
      <img src="${escapeHtml(p.image_url || '')}" alt="${escapeHtml(p.name)}" onerror="this.src='https://images.unsplash.com/photo-1541643600914-78b084683702?w=400'"/>
      <div class="admin-product-info">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="admin-price">${formatPrice(p.price)}</p>
        <p class="admin-type">Type: ${typeText}</p>
        ${p.mrp ? `<p class="admin-mrp">MRP: ${formatPrice(p.mrp)}</p>` : ''}
        <p class="admin-badge">Badge: ${badgeText}</p>
        <p class="admin-order">Order: ${p.display_order || 'Not set'}</p>
        <p class="admin-status">Status: ${showStatus ? '<span style="color:#22c55e;">✓ Visible</span>' : '<span style="color:#fca5a5;">⊙ Hidden</span>'}</p>
        <p class="admin-desc">${escapeHtml(shortDesc)}${(p.description || '').length > 80 ? '…' : ''}</p>
      </div>
      <div class="admin-actions">
        <button onclick="openEditModal(${p.id})" class="edit-btn"><i class="fas fa-edit"></i> Edit</button>
        <button onclick="deleteProduct(${p.id})" class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
      </div>
    </div>`;
  }).join('');
}

function reorderProducts() {
  const sortValue = document.getElementById('productSortOrder').value;
  loadAdminProducts(sortValue);
  showToast('Products reordered!', 'success');
}

// ============================================================
// ADMIN — Add, Edit, Delete Products
// ============================================================
function initSizePriceSection() {
  const productType = document.getElementById('productType');
  const sizeSection = document.getElementById('sizePriceSection');
  
  if (!productType || !sizeSection) return;
  
  function updateSizeFields() {
    const type = productType.value;
    
    if (type === 'perfume') {
      sizeSection.innerHTML = `
        <div class="form-group">
          <label>Perfume Sizes & Prices</label>
          <div class="size-price-grid">
            <div class="size-item">
              <label>20ml Price (₹)</label>
              <input type="number" id="sizePrice20ml" step="0.01" min="0" placeholder="e.g. 499">
            </div>
            <div class="size-item">
              <label>50ml Price (₹)</label>
              <input type="number" id="sizePrice50ml" step="0.01" min="0" placeholder="e.g. 999">
            </div>
            <div class="size-item">
              <label>100ml Price (₹)</label>
              <input type="number" id="sizePrice100ml" step="0.01" min="0" placeholder="e.g. 1499">
            </div>
          </div>
        </div>
      `;
    } else if (type === 'attar') {
      sizeSection.innerHTML = `
        <div class="form-group">
          <label>Attar Sizes & Prices</label>
          <div class="size-price-grid">
            <div class="size-item">
              <label>3ml Price (₹)</label>
              <input type="number" id="sizePrice3ml" step="0.01" min="0" placeholder="e.g. 199">
            </div>
            <div class="size-item">
              <label>6ml Price (₹)</label>
              <input type="number" id="sizePrice6ml" step="0.01" min="0" placeholder="e.g. 349">
            </div>
            <div class="size-item">
              <label>12ml Price (₹)</label>
              <input type="number" id="sizePrice12ml" step="0.01" min="0" placeholder="e.g. 599">
            </div>
          </div>
        </div>
      `;
    } else {
      sizeSection.innerHTML = `
        <div class="form-group">
          <label>Custom Product Details</label>
          <div class="size-price-grid">
            <div class="size-item">
              <label>Size/Quantity (Text)</label>
              <input type="text" id="customSize" placeholder="e.g. 50g, 100ml, 1 Piece">
            </div>
            <div class="size-item">
              <label>Price (₹)</label>
              <input type="number" id="customPrice" step="0.01" min="0" placeholder="e.g. 799">
            </div>
          </div>
        </div>
      `;
    }
  }
  
  productType.addEventListener('change', updateSizeFields);
  updateSizeFields();
}

async function addProduct(event) {
  event.preventDefault();
  const btn = event.submitter || document.querySelector('#addProductForm .admin-submit-btn');

  const name = document.getElementById('productName').value.trim();
  const price = parseFloat(document.getElementById('productPrice').value);
  const mrp = document.getElementById('productMrp').value ? parseFloat(document.getElementById('productMrp').value) : null;
  const badge = document.getElementById('productBadge').value;
  const display_order = document.getElementById('productOrder').value ? parseInt(document.getElementById('productOrder').value) : null;
  const show = document.getElementById('productShow').checked;
  const description = document.getElementById('productDescription').value.trim();
  const product_type = document.getElementById('productType').value;
  
  const image_url = document.getElementById('productImage').value.trim();
  const image_url2 = document.getElementById('productImage2').value.trim() || null;
  const image_url3 = document.getElementById('productImage3').value.trim() || null;
  const image_url4 = document.getElementById('productImage4').value.trim() || null;
  const image_url5 = document.getElementById('productImage5').value.trim() || null;

  if (!name || isNaN(price) || !description || !image_url) {
    return showToast('Please fill all required fields.', 'error');
  }

  let sizeData = {};
  if (product_type === 'perfume') {
    sizeData = {
      size_price_20ml: document.getElementById('sizePrice20ml')?.value || null,
      size_price_50ml: document.getElementById('sizePrice50ml')?.value || null,
      size_price_100ml: document.getElementById('sizePrice100ml')?.value || null
    };
  } else if (product_type === 'attar') {
    sizeData = {
      size_price_3ml: document.getElementById('sizePrice3ml')?.value || null,
      size_price_6ml: document.getElementById('sizePrice6ml')?.value || null,
      size_price_12ml: document.getElementById('sizePrice12ml')?.value || null
    };
  } else {
    sizeData = {
      custom_size: document.getElementById('customSize')?.value || null,
      custom_price: document.getElementById('customPrice')?.value || null
    };
  }

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding…'; }

  const { error } = await supabase
    .from('products')
    .insert([{ 
      name, price, mrp, badge, display_order, show, description, 
      image_url, image_url2, image_url3, image_url4, image_url5,
      product_type, ...sizeData
    }]);

  if (error) {
    showToast('Error adding product: ' + error.message, 'error');
  } else {
    showToast('Product added successfully!');
    document.getElementById('addProductForm').reset();
    loadAdminProducts(currentSort);
  }

  if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Add Product'; }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product? This cannot be undone.')) return;
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    showToast('Error deleting product.', 'error');
  } else {
    showToast('Product deleted.');
    loadAdminProducts(currentSort);
  }
}

function openEditModal(id) {
  const modal = document.getElementById('editModal');
  if (!modal) return;
  modal.style.display = 'flex';

  supabase.from('products').select('*').eq('id', id).single().then(({ data, error }) => {
    if (error || !data) return showToast('Error loading product.', 'error');
    document.getElementById('editId').value = data.id;
    document.getElementById('editName').value = data.name;
    document.getElementById('editPrice').value = data.price;
    document.getElementById('editMrp').value = data.mrp || '';
    document.getElementById('editBadge').value = data.badge || 'none';
    document.getElementById('editOrder').value = data.display_order || '';
    document.getElementById('editShow').checked = data.show !== false;
    document.getElementById('editDescription').value = data.description || '';
    document.getElementById('editImage').value = data.image_url || '';
    document.getElementById('editImage2').value = data.image_url2 || '';
    document.getElementById('editImage3').value = data.image_url3 || '';
    document.getElementById('editImage4').value = data.image_url4 || '';
    document.getElementById('editImage5').value = data.image_url5 || '';
    document.getElementById('editProductType').value = data.product_type || 'perfume';
    
    const type = data.product_type || 'perfume';
    const editSizeSection = document.getElementById('editSizePriceSection');
    
    if (type === 'perfume') {
      editSizeSection.innerHTML = `
        <div class="form-group">
          <label>Perfume Sizes & Prices</label>
          <div class="size-price-grid">
            <div class="size-item">
              <label>20ml Price (₹)</label>
              <input type="number" id="editSizePrice20ml" step="0.01" min="0" value="${data.size_price_20ml || ''}">
            </div>
            <div class="size-item">
              <label>50ml Price (₹)</label>
              <input type="number" id="editSizePrice50ml" step="0.01" min="0" value="${data.size_price_50ml || ''}">
            </div>
            <div class="size-item">
              <label>100ml Price (₹)</label>
              <input type="number" id="editSizePrice100ml" step="0.01" min="0" value="${data.size_price_100ml || ''}">
            </div>
          </div>
        </div>
      `;
    } else if (type === 'attar') {
      editSizeSection.innerHTML = `
        <div class="form-group">
          <label>Attar Sizes & Prices</label>
          <div class="size-price-grid">
            <div class="size-item">
              <label>3ml Price (₹)</label>
              <input type="number" id="editSizePrice3ml" step="0.01" min="0" value="${data.size_price_3ml || ''}">
            </div>
            <div class="size-item">
              <label>6ml Price (₹)</label>
              <input type="number" id="editSizePrice6ml" step="0.01" min="0" value="${data.size_price_6ml || ''}">
            </div>
            <div class="size-item">
              <label>12ml Price (₹)</label>
              <input type="number" id="editSizePrice12ml" step="0.01" min="0" value="${data.size_price_12ml || ''}">
            </div>
          </div>
        </div>
      `;
    } else {
      editSizeSection.innerHTML = `
        <div class="form-group">
          <label>Custom Product Details</label>
          <div class="size-price-grid">
            <div class="size-item">
              <label>Size/Quantity (Text)</label>
              <input type="text" id="editCustomSize" value="${data.custom_size || ''}">
            </div>
            <div class="size-item">
              <label>Price (₹)</label>
              <input type="number" id="editCustomPrice" step="0.01" min="0" value="${data.custom_price || ''}">
            </div>
          </div>
        </div>
      `;
    }
  });
}

async function updateProduct(event) {
  event.preventDefault();
  const btn = event.submitter || document.querySelector('#editProductForm .admin-submit-btn');

  const id = document.getElementById('editId').value;
  const name = document.getElementById('editName').value.trim();
  const price = parseFloat(document.getElementById('editPrice').value);
  const mrp = document.getElementById('editMrp').value ? parseFloat(document.getElementById('editMrp').value) : null;
  const badge = document.getElementById('editBadge').value;
  const display_order = document.getElementById('editOrder').value ? parseInt(document.getElementById('editOrder').value) : null;
  const show = document.getElementById('editShow').checked;
  const description = document.getElementById('editDescription').value.trim();
  const product_type = document.getElementById('editProductType').value;
  
  const image_url = document.getElementById('editImage').value.trim();
  const image_url2 = document.getElementById('editImage2').value.trim() || null;
  const image_url3 = document.getElementById('editImage3').value.trim() || null;
  const image_url4 = document.getElementById('editImage4').value.trim() || null;
  const image_url5 = document.getElementById('editImage5').value.trim() || null;

  if (!name || isNaN(price) || !description || !image_url) {
    return showToast('Please fill all required fields.', 'error');
  }

  let sizeData = {};
  if (product_type === 'perfume') {
    sizeData = {
      size_price_20ml: document.getElementById('editSizePrice20ml')?.value || null,
      size_price_50ml: document.getElementById('editSizePrice50ml')?.value || null,
      size_price_100ml: document.getElementById('editSizePrice100ml')?.value || null
    };
  } else if (product_type === 'attar') {
    sizeData = {
      size_price_3ml: document.getElementById('editSizePrice3ml')?.value || null,
      size_price_6ml: document.getElementById('editSizePrice6ml')?.value || null,
      size_price_12ml: document.getElementById('editSizePrice12ml')?.value || null
    };
  } else {
    sizeData = {
      custom_size: document.getElementById('editCustomSize')?.value || null,
      custom_price: document.getElementById('editCustomPrice')?.value || null
    };
  }

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating…'; }

  const { error } = await supabase
    .from('products')
    .update({ 
      name, price, mrp, badge, display_order, show, description, 
      image_url, image_url2, image_url3, image_url4, image_url5,
      product_type, ...sizeData
    })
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

async function loadAllUsers() {
  const container = document.getElementById('usersTableBody');
  if (!container) return;

  const { data: users, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    container.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#fca5a5;">Error loading users.</td></tr>';
    return;
  }

  if (!users || users.length === 0) {
    container.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#5a5448;">No users registered yet.</td></tr>';
    return;
  }

  const statsDiv = document.getElementById('userStats');
  if (statsDiv) {
    statsDiv.innerHTML = `<span class="user-count"><i class="fas fa-users"></i> Total Users: ${users.length}</span>`;
  }

  container.innerHTML = users.map(user => `
    <tr>
      <td><i class="fas fa-user-circle"></i> ${escapeHtml(user.name)}</td>
      <td><i class="fas fa-envelope"></i> ${escapeHtml(user.email)}</td>
      <td><i class="fas fa-phone"></i> ${escapeHtml(user.mobile || 'N/A')}</td>
      <td><i class="fas fa-calendar"></i> ${user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</td>
    </tr>
  `).join('');
}

// ============================================================
// FORM LISTENERS
// ============================================================
const addProductForm = document.getElementById('addProductForm');
if (addProductForm) {
  addProductForm.addEventListener('submit', addProduct);
  initSizePriceSection();
}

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

// Make functions globally available
window.openProductModal = openProductModal;
window.selectSize = selectSize;
window.changeModalImage = changeModalImage;
window.setModalImage = setModalImage;
window.orderOnWhatsApp = orderOnWhatsApp;
window.closeProductModal = closeProductModal;
window.reorderProducts = reorderProducts;
window.openEditModal = openEditModal;
window.deleteProduct = deleteProduct;
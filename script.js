import * as THREE from 'three';

const CONFIG = {
  // Replace with your real WhatsApp number in international format (digits only, no '+')
  whatsappNumber: '910000000000',
  currency: '₹',
};

const MENU_CATALOG = {
  'classic-masala-chai': { name: 'Classic Masala Chai', price: 30 },
  'ginger-chai': { name: 'Ginger Chai', price: 25 },
  'elaichi-chai': { name: 'Elaichi Chai', price: 30 },
  'kulhad-chai': { name: 'Kulhad Chai', price: 40 },
  'saffron-chai': { name: 'Saffron Chai', price: 60 },
  'iced-lemon-tea': { name: 'Iced Lemon Tea', price: 50 },
  'samosa': { name: 'Samosa', price: 20 },
  'veg-sandwich': { name: 'Veg Sandwich', price: 55 },
  'cookies': { name: 'Cookies', price: 30 },
  'bun-maska': { name: 'Bun Maska', price: 35 },
};

const INGREDIENTS = {
  elaichi: { name: 'Elaichi', price: 5, color: '#7BAE5E', tint: '#C28A5B' },
  adrak: { name: 'Adrak', price: 5, color: '#E3B34C', tint: '#B87844' },
  tulsi: { name: 'Tulsi', price: 5, color: '#4D8B55', tint: '#B17D4E' },
  kesar: { name: 'Kesar', price: 20, color: '#D96B27', tint: '#D49242' },
  masala: { name: 'Chai Masala', price: 5, color: '#8C4A27', tint: '#9C5C33' },
  sugar: { name: 'Sugar Cube', price: 0, color: '#FFF8EC', tint: '#BF8452' },
  milk: { name: 'Extra Milk', price: 5, color: '#F5E6D3', tint: '#DEC2A2' },
  biscuit: { name: 'Biscuit', price: 10, color: '#C49A5A', tint: '#C48B58' },
};

function buildWhatsAppUrl(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ==========================================================================
   1. Procedural Textures for Kulhad, Biscuit, Shadow & Steam
   ========================================================================== */
function createKulhadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich terracotta clay base
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#9E4B2B');
  grad.addColorStop(0.55, '#8A3E22');
  grad.addColorStop(1, '#6E2E18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle clay speckle
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const r = Math.random() * 1.6 + 0.4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,235,210,0.06)' : 'rgba(40,15,5,0.09)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Geometric cream painted band (inspired by artisanal kulhads)
  const bandTop = 190;
  const bandBottom = 310;
  ctx.strokeStyle = 'rgba(255, 244, 224, 0.85)';
  ctx.lineWidth = 6;

  // Horizontal framing lines
  ctx.beginPath();
  ctx.moveTo(0, bandTop);
  ctx.lineTo(1024, bandTop);
  ctx.moveTo(0, bandBottom);
  ctx.lineTo(1024, bandBottom);
  ctx.stroke();

  // Diamond / chevron motifs around circumference
  const step = 64;
  ctx.lineWidth = 5;
  for (let x = 0; x < 1024; x += step) {
    const midX = x + step / 2;
    const midY = (bandTop + bandBottom) / 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, midY);
    ctx.lineTo(midX, bandTop + 16);
    ctx.lineTo(x + step - 8, midY);
    ctx.lineTo(midX, bandBottom - 16);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 244, 224, 0.75)';
    ctx.beginPath();
    ctx.arc(midX, midY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftCircleTexture(innerColor, outerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/* ==========================================================================
   2. Three.js 3D Kulhad Scene & Scroll Choreography
   ========================================================================== */
function init3DScene() {
  const canvas = document.getElementById('chai-canvas');
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.85, 6.2);

  // Warm Studio Lighting
  const ambient = new THREE.AmbientLight('#FFF5E4', 1.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#FFE7C2', 2.2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#C49A5A', 1.1);
  rimLight.position.set(-5, 3, -3);
  scene.add(rimLight);

  // Root Group for the Kulhad + Biscuit + Steam
  const cupGroup = new THREE.Group();
  scene.add(cupGroup);

  // Kulhad outer + inner lathe profile
  const points = [
    new THREE.Vector2(0.0, -1.05),
    new THREE.Vector2(0.62, -1.05),
    new THREE.Vector2(0.68, -0.95),
    new THREE.Vector2(0.86, 0.45),
    new THREE.Vector2(0.95, 0.92),
    new THREE.Vector2(0.98, 1.02),
    new THREE.Vector2(0.90, 1.04),
    new THREE.Vector2(0.86, 0.92),
    new THREE.Vector2(0.76, 0.25),
    new THREE.Vector2(0.55, -0.85),
    new THREE.Vector2(0.0, -0.85),
  ];
  const kulhadGeo = new THREE.LatheGeometry(points, 64);
  const kulhadMat = new THREE.MeshStandardMaterial({
    map: createKulhadTexture(),
    roughness: 0.78,
    metalness: 0.04,
  });
  const kulhadMesh = new THREE.Mesh(kulhadGeo, kulhadMat);
  cupGroup.add(kulhadMesh);

  // Chai Liquid Surface inside Kulhad
  const baseLiquidColor = new THREE.Color('#BA7D4B');
  const targetLiquidColor = new THREE.Color('#BA7D4B');
  const liquidGeo = new THREE.CylinderGeometry(0.85, 0.80, 0.14, 48);
  const liquidMat = new THREE.MeshStandardMaterial({
    color: baseLiquidColor,
    roughness: 0.22,
    metalness: 0.05,
  });
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = 0.72;
  cupGroup.add(liquidMesh);

  // Biscuit resting beside the kulhad
  const biscuitGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.09, 32);
  const biscuitMat = new THREE.MeshStandardMaterial({
    color: '#D2A25E',
    roughness: 0.85,
  });
  const biscuitMesh = new THREE.Mesh(biscuitGeo, biscuitMat);
  biscuitMesh.position.set(1.18, -0.96, 0.35);
  biscuitMesh.rotation.z = 0.08;
  cupGroup.add(biscuitMesh);

  // Soft Ground Shadow
  const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createSoftCircleTexture('rgba(36, 18, 10, 0.32)', 'rgba(36, 18, 10, 0)'),
    transparent: true,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0.25, -1.07, 0);
  cupGroup.add(shadowMesh);

  // Rising Steam Particles
  const steamCount = 26;
  const steamPositions = new Float32Array(steamCount * 3);
  const steamSpeeds = [];
  for (let i = 0; i < steamCount; i++) {
    steamPositions[i * 3] = (Math.random() - 0.5) * 0.75;
    steamPositions[i * 3 + 1] = 0.85 + Math.random() * 1.4;
    steamPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.75;
    steamSpeeds.push(0.004 + Math.random() * 0.005);
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  const steamMat = new THREE.PointsMaterial({
    map: createSoftCircleTexture('rgba(255, 248, 236, 0.32)', 'rgba(255, 248, 236, 0)'),
    size: 0.65,
    transparent: true,
    depthWrite: false,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  cupGroup.add(steamPoints);

  // Dropping Ingredient Particles
  const drops = [];
  let bounceVelocity = 0;
  let bounceOffset = 0;

  function dropIngredient(hexColor) {
    const geo = new THREE.DodecahedronGeometry(0.11, 0);
    const mat = new THREE.MeshStandardMaterial({ color: hexColor, roughness: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((Math.random() - 0.5) * 0.35, 2.5, (Math.random() - 0.5) * 0.35);
    cupGroup.add(mesh);
    drops.push({ mesh, vy: -0.06 });
  }

  function setLiquidTint(hexColor) {
    targetLiquidColor.set(hexColor);
  }

  // Scroll Choreography Targets
  const sections = Array.from(document.querySelectorAll('[data-scene]'));
  const pointer = { x: 0, y: 0 };

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function getTargetPose() {
    const isMobile = window.innerWidth < 900;
    const scrollMid = window.scrollY + window.innerHeight * 0.48;
    let activeName = 'hero';

    for (const sec of sections) {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (scrollMid >= top && scrollMid < bottom) {
        activeName = sec.dataset.scene;
        break;
      }
    }

    const spin = window.scrollY * 0.0028;

    if (isMobile) {
      return {
        x: activeName === 'builder' ? 0.65 : 0.72,
        y: activeName === 'builder' ? -0.75 : -0.88,
        scale: 0.56,
        rotX: 0.28,
        rotY: spin,
      };
    }

    switch (activeName) {
      case 'builder':
        return { x: 0.18, y: -0.15, scale: 0.84, rotX: 0.42, rotY: spin };
      case 'menu':
        return { x: -2.25, y: -0.05, scale: 0.86, rotX: 0.22, rotY: spin + 0.5 };
      case 'hours':
        return { x: 1.95, y: -0.05, scale: 0.88, rotX: 0.25, rotY: spin };
      case 'contact':
        return { x: 1.95, y: -0.05, scale: 0.86, rotX: 0.22, rotY: spin };
      case 'hero':
      default:
        return { x: 1.75, y: 0.05, scale: 0.92, rotX: 0.24, rotY: spin - 0.35 };
    }
  }

  const current = { x: 1.75, y: -0.12, scale: 1.0, rotX: 0.24, rotY: -0.35 };
  let idleTime = 0;

  function animate() {
    requestAnimationFrame(animate);
    idleTime += 0.014;

    const target = getTargetPose();
    const ease = 0.075;

    current.x += (target.x - current.x) * ease;
    current.y += (target.y - current.y) * ease;
    current.scale += (target.scale - current.scale) * ease;
    current.rotX += (target.rotX - current.rotX) * ease;
    current.rotY += (target.rotY - current.rotY) * ease;

    // Gentle bounce when ingredient hits chai
    if (bounceOffset !== 0 || bounceVelocity !== 0) {
      bounceVelocity += -bounceOffset * 0.18;
      bounceVelocity *= 0.8;
      bounceOffset += bounceVelocity;
      if (Math.abs(bounceOffset) < 0.001 && Math.abs(bounceVelocity) < 0.001) {
        bounceOffset = 0;
        bounceVelocity = 0;
      }
    }

    cupGroup.position.set(
      current.x + pointer.x * 0.06,
      current.y + Math.sin(idleTime) * 0.04 + bounceOffset,
      0
    );
    cupGroup.scale.setScalar(current.scale);
    cupGroup.rotation.set(
      current.rotX + pointer.y * 0.05,
      current.rotY + idleTime * 0.18 + pointer.x * 0.08,
      0
    );

    // Smoothly shift chai colour
    liquidMat.color.lerp(targetLiquidColor, 0.06);

    // Animate rising steam
    const pos = steamGeo.attributes.position;
    for (let i = 0; i < steamCount; i++) {
      let y = pos.getY(i) + steamSpeeds[i];
      let x = pos.getX(i) + Math.sin(idleTime * 1.5 + i) * 0.002;
      if (y > 2.4) {
        y = 0.85;
        x = (Math.random() - 0.5) * 0.65;
      }
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;

    // Animate dropping ingredients
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.vy -= 0.006;
      d.mesh.position.y += d.vy;
      d.mesh.rotation.x += 0.12;
      d.mesh.rotation.z += 0.1;
      if (d.mesh.position.y <= 0.72) {
        cupGroup.remove(d.mesh);
        d.mesh.geometry.dispose();
        d.mesh.material.dispose();
        drops.splice(i, 1);
        bounceVelocity = -0.035;
      }
    }

    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();

  return { dropIngredient, setLiquidTint };
}

/* ==========================================================================
   3. Order Tray, 3D Builder Receipt, Mobile Drawer & Contact Form
   ========================================================================== */
const tray = [];

function initApp(sceneApi) {
  const countEl = document.getElementById('tray-count');
  const trayDialog = document.getElementById('order-tray-dialog');
  const openTrayBtn = document.getElementById('open-tray-btn');
  const closeTrayBtn = document.getElementById('close-tray-btn');
  const clearTrayBtn = document.getElementById('clear-tray-btn');
  const trayItemsEl = document.getElementById('tray-items');
  const trayEmptyEl = document.getElementById('tray-empty');
  const trayTotalEl = document.getElementById('tray-total');
  const trayWaBtn = document.getElementById('tray-wa-btn');

  function renderTray() {
    const totalQty = tray.reduce((s, i) => s + i.qty, 0);
    const totalPrice = tray.reduce((s, i) => s + i.price * i.qty, 0);
    countEl.textContent = String(totalQty);
    trayTotalEl.textContent = `${CONFIG.currency}${totalPrice}`;
    trayItemsEl.innerHTML = '';

    if (tray.length === 0) {
      trayEmptyEl.hidden = false;
      trayWaBtn.href = buildWhatsAppUrl('Hello Chai Culture, I would like to place an order.');
      return;
    }

    trayEmptyEl.hidden = true;
    tray.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'tray-item';
      li.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          ${item.details ? `<div style="font-size:0.8rem;opacity:0.75">${item.details}</div>` : ''}
        </div>
        <div class="tray-item-controls">
          <button type="button" data-idx="${idx}" data-delta="-1" aria-label="Decrease">−</button>
          <span>${item.qty}</span>
          <button type="button" data-idx="${idx}" data-delta="1" aria-label="Increase">+</button>
          <strong style="min-width:3rem;text-align:right">${CONFIG.currency}${item.price * item.qty}</strong>
        </div>
      `;
      trayItemsEl.appendChild(li);
    });

    trayItemsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const delta = Number(btn.dataset.delta);
        tray[idx].qty += delta;
        if (tray[idx].qty <= 0) tray.splice(idx, 1);
        renderTray();
      });
    });

    const summary = tray
      .map((i) => `• ${i.qty}x ${i.name}${i.details ? ` (${i.details})` : ''} — ${CONFIG.currency}${i.price * i.qty}`)
      .join('\n');
    trayWaBtn.href = buildWhatsAppUrl(`Hello Chai Culture! Sample Order:\n${summary}\nTotal: ${CONFIG.currency}${totalPrice}`);
  }

  function addToTray(item) {
    const existing = tray.find((x) => x.key === item.key);
    if (existing) existing.qty += 1;
    else tray.push({ ...item, qty: 1 });
    renderTray();
  }

  openTrayBtn?.addEventListener('click', () => {
    trayDialog.showModal();
    openTrayBtn.setAttribute('aria-expanded', 'true');
  });
  closeTrayBtn?.addEventListener('click', () => trayDialog.close());
  trayDialog?.addEventListener('close', () => openTrayBtn.setAttribute('aria-expanded', 'false'));
  trayDialog?.addEventListener('click', (e) => {
    if (e.target === trayDialog) trayDialog.close();
  });
  clearTrayBtn?.addEventListener('click', () => {
    tray.length = 0;
    renderTray();
  });

  // Menu "+ Add" buttons
  document.querySelectorAll('.add-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const item = MENU_CATALOG[id];
      if (!item) return;
      addToTray({ key: id, name: item.name, details: '', price: item.price });
      const orig = btn.textContent;
      btn.textContent = 'Added';
      setTimeout(() => { btn.textContent = orig; }, 1000);
    });
  });

  // 3D Builder Ingredients
  const selectedIngredients = new Set();
  const receiptList = document.getElementById('receipt-list');
  const receiptTotal = document.getElementById('receipt-total');
  const receiptStatus = document.getElementById('receipt-status');
  const addBuiltBtn = document.getElementById('add-built-chai-btn');
  const resetBtn = document.getElementById('reset-chai-btn');

  function renderReceipt() {
    let total = 25;
    receiptList.innerHTML = '<li><span>Kulhad chai (base)</span><span>₹25</span></li>';
    selectedIngredients.forEach((key) => {
      const ing = INGREDIENTS[key];
      total += ing.price;
      const li = document.createElement('li');
      li.innerHTML = `<span>${ing.name}</span><span>+₹${ing.price}</span>`;
      receiptList.appendChild(li);
    });
    receiptTotal.textContent = `${CONFIG.currency}${total}`;
    return total;
  }

  document.querySelectorAll('.ing-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const key = pill.dataset.ing;
      const ing = INGREDIENTS[key];
      if (!ing) return;

      if (selectedIngredients.has(key)) {
        selectedIngredients.delete(key);
        pill.classList.remove('is-active');
      } else {
        selectedIngredients.add(key);
        pill.classList.add('is-active');
        sceneApi?.dropIngredient(ing.color);
        sceneApi?.setLiquidTint(ing.tint);
      }
      receiptStatus.textContent = '';
      renderReceipt();
    });
  });

  resetBtn?.addEventListener('click', () => {
    selectedIngredients.clear();
    document.querySelectorAll('.ing-pill').forEach((p) => p.classList.remove('is-active'));
    sceneApi?.setLiquidTint('#BA7D4B');
    receiptStatus.textContent = '';
    renderReceipt();
  });

  addBuiltBtn?.addEventListener('click', () => {
    const total = renderReceipt();
    const list = Array.from(selectedIngredients).map((k) => INGREDIENTS[k].name);
    const details = list.length ? list.join(', ') : 'Classic Kulhad Base';
    addToTray({
      key: `3d-chai-${details}`,
      name: 'Custom Kulhad Chai',
      details,
      price: total,
    });
    receiptStatus.textContent = 'Added your custom 3D kulhad chai to the Order Tray.';
  });

  // Mobile Drawer
  const drawer = document.getElementById('mobile-drawer');
  const drawerOpen = document.getElementById('drawer-open');
  const drawerClose = document.getElementById('drawer-close');
  drawerOpen?.addEventListener('click', () => {
    drawer.showModal();
    drawerOpen.setAttribute('aria-expanded', 'true');
  });
  drawerClose?.addEventListener('click', () => drawer.close());
  drawer?.addEventListener('close', () => drawerOpen.setAttribute('aria-expanded', 'false'));
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer) drawer.close();
  });
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.close()));

  // Contact Form Demo Validation
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const contactWa = document.getElementById('contact-wa-link');
  if (contactWa) contactWa.href = buildWhatsAppUrl('Hello Chai Culture!');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      firstInvalid?.focus();
      formStatus.textContent = 'Please complete all required fields with valid details.';
      return;
    }
    const name = form.elements.name.value.trim();
    form.reset();
    formStatus.textContent = `Thank you, ${name}! Demo mode: your message was validated locally.`;
  });

  renderTray();
  renderReceipt();
}

document.addEventListener('DOMContentLoaded', () => {
  const sceneApi = init3DScene();
  initApp(sceneApi);
});

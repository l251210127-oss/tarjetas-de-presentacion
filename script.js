// Configuración inicial de los enlaces de cada QR
const CARD_CONFIG = {
  webUrl: 'https://www.frevidence.com',
  officeUrl: 'https://maps.google.com/?q=Ciudad+de+Mexico'
};

document.addEventListener('DOMContentLoaded', () => {
  const card = document.getElementById('card');
  const floorShadow = document.getElementById('floor-shadow');
  const qrWebContainer = document.getElementById('qr-web-container');
  const qrOfficeContainer = document.getElementById('qr-office-container');
  const qrWebLink = document.getElementById('qr-web-link');
  const qrOfficeLink = document.getElementById('qr-office-link');

  // Elementos del modal de configuración
  const openConfigBtn = document.getElementById('open-config-btn');
  const cancelConfigBtn = document.getElementById('cancel-config-btn');
  const configModal = document.getElementById('config-modal');
  const configForm = document.getElementById('config-form');
  const inputWebUrl = document.getElementById('input-web-url');
  const inputOfficeUrl = document.getElementById('input-office-url');

  // Cargar enlaces guardados previamente si existen
  const savedWeb = localStorage.getItem('frevidence_web_url');
  const savedOffice = localStorage.getItem('frevidence_office_url');
  if (savedWeb) CARD_CONFIG.webUrl = savedWeb;
  if (savedOffice) CARD_CONFIG.officeUrl = savedOffice;

  // Generar códigos QR nítidos
  function renderQRCodes() {
    qrWebContainer.innerHTML = '';
    qrOfficeContainer.innerHTML = '';

    qrWebLink.href = CARD_CONFIG.webUrl;
    qrOfficeLink.href = CARD_CONFIG.officeUrl;

    new QRCode(qrWebContainer, {
      text: CARD_CONFIG.webUrl,
      width: 240,
      height: 240,
      colorDark: '#000000',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M
    });

    new QRCode(qrOfficeContainer, {
      text: CARD_CONFIG.officeUrl,
      width: 260,
      height: 260,
      colorDark: '#000000',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  renderQRCodes();

  // Evitar que tocar un QR voltee la tarjeta
  [qrWebLink, qrOfficeLink].forEach((link) => {
    link.addEventListener('click', (event) => {
      event.stopPropagation();
    });
    link.addEventListener('keydown', (event) => {
      event.stopPropagation();
    });
  });

  // Estado de animación 3D (levitación inicial + giro suave + volteo al toque)
  let isFlipped = false;
  let isHovering = false;
  let pointerTiltX = 0;
  let pointerTiltY = 0;
  let currentRotY = 0;
  let currentRotX = 0;
  let startTime = performance.now();

  function toggleFlip() {
    isFlipped = !isFlipped;
  }

  card.addEventListener('click', () => {
    toggleFlip();
  });

  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleFlip();
    }
  });

  // Inclinación sutil al mover el puntero en escritorio
  card.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    isHovering = true;
    const rect = card.getBoundingClientRect();
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    pointerTiltY = normX * 16;
    pointerTiltX = -normY * 12;
  });

  card.addEventListener('pointerleave', () => {
    isHovering = false;
    pointerTiltX = 0;
    pointerTiltY = 0;
  });

  // Bucle de animación suave a 60fps
  function animate(now) {
    const elapsed = (now - startTime) / 1000;

    // Flotación vertical suave
    const floatY = Math.sin(elapsed * 2.1) * 7;

    // Oscilación sutil sobre su eje al inicio
    const idleOscillationY = isHovering ? 0 : Math.sin(elapsed * 1.45) * 9;
    const idleOscillationX = isHovering ? 0 : Math.cos(elapsed * 1.15) * 3.5;

    const baseFlipY = isFlipped ? 180 : 0;
    const targetRotY = baseFlipY + idleOscillationY + pointerTiltY;
    const targetRotX = idleOscillationX + pointerTiltX;

    // Interpolación suave (lerp)
    currentRotY += (targetRotY - currentRotY) * 0.1;
    currentRotX += (targetRotX - currentRotX) * 0.1;

    card.style.transform = `translateY(${floatY.toFixed(2)}px) rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;

    // Sincronizar sombra del suelo con la altura de flotación
    const shadowScale = 1 - floatY * 0.012;
    const shadowOpacity = 0.85 - floatY * 0.025;
    floorShadow.style.transform = `scale(${shadowScale.toFixed(3)})`;
    floorShadow.style.opacity = Math.max(0.35, Math.min(1, shadowOpacity)).toFixed(2);

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

  // Gestión del modal para personalizar enlaces QR
  openConfigBtn.addEventListener('click', () => {
    inputWebUrl.value = CARD_CONFIG.webUrl;
    inputOfficeUrl.value = CARD_CONFIG.officeUrl;
    if (typeof configModal.showModal === 'function') {
      configModal.showModal();
    }
  });

  cancelConfigBtn.addEventListener('click', () => {
    configModal.close();
  });

  configForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const newWeb = inputWebUrl.value.trim();
    const newOffice = inputOfficeUrl.value.trim();

    if (newWeb) {
      CARD_CONFIG.webUrl = newWeb;
      localStorage.setItem('frevidence_web_url', newWeb);
    }
    if (newOffice) {
      CARD_CONFIG.officeUrl = newOffice;
      localStorage.setItem('frevidence_office_url', newOffice);
    }

    renderQRCodes();
    configModal.close();
  });
});
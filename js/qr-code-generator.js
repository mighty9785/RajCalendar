(function () {
  const form = document.getElementById('qr-form');
  const input = document.getElementById('qr-url');
  const statusMessage = document.getElementById('qr-status');
  const previewArea = document.getElementById('qr-preview');
  const generateButton = document.getElementById('generate-btn');
  const clearButton = document.getElementById('clear-btn');
  const downloadButton = document.getElementById('download-btn');
  let qrCodeInstance = null;

  function setStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = 'mt-4 min-h-[1.5rem] text-sm font-medium';

    if (type === 'error') {
      statusMessage.classList.add('text-rose-700');
      input.setAttribute('aria-invalid', 'true');
    } else if (type === 'success') {
      statusMessage.classList.add('text-emerald-700');
      input.setAttribute('aria-invalid', 'false');
    } else {
      statusMessage.classList.add('text-gray-600');
      input.setAttribute('aria-invalid', 'false');
    }
  }

  function isValidUrl(value) {
    try {
      const parsed = new URL(value);
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch (error) {
      return false;
    }
  }

  function showPlaceholder() {
    previewArea.innerHTML = `
      <div class="qr-placeholder">
        <div class="qr-placeholder-icon" aria-hidden="true">
          <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="12" width="56" height="56" rx="12" stroke="#1e3a8a" stroke-width="3" opacity="0.8"/>
            <rect x="23" y="23" width="34" height="34" rx="8" stroke="#be123c" stroke-width="3" opacity="0.8"/>
            <path d="M31 31H40V40H31V31ZM40 31H49V40H40V31ZM31 40H40V49H31V40ZM40 40H49V49H40V40Z" fill="#1e3a8a"/>
            <path d="M52 32H57V37H52V32ZM52 43H57V48H52V43Z" fill="#be123c"/>
          </svg>
        </div>
        <p class="mt-4 text-sm font-semibold text-gray-700">Your QR code preview will appear here.</p>
      </div>
    `;
    downloadButton.disabled = true;
    downloadButton.classList.add('download-disabled');
    downloadButton.classList.remove('download-enabled');
  }

  function resetGenerator() {
    if (qrCodeInstance) {
      qrCodeInstance.clear();
      qrCodeInstance = null;
    }

    showPlaceholder();
    input.value = '';
    input.setAttribute('aria-invalid', 'false');
    setStatus('', 'neutral');
    generateButton.disabled = false;
    clearButton.disabled = false;
  }

  function createQrCode(text) {
    if (typeof QRCode === 'undefined') {
      setStatus('QR library could not be loaded. Please refresh the page and try again.', 'error');
      return;
    }

    previewArea.innerHTML = '';
    qrCodeInstance = new QRCode(previewArea, {
      text: text,
      width: 240,
      height: 240,
      colorDark: '#1e3a8a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
      useSafeArea: true
    });

    const canvas = previewArea.querySelector('canvas');
    if (!canvas) {
      setStatus('QR code preview could not be generated. Please verify the input and try again.', 'error');
      return;
    }

    canvas.setAttribute('aria-label', 'Generated QR code preview');
    downloadButton.disabled = false;
    downloadButton.classList.remove('download-disabled');
    downloadButton.classList.add('download-enabled');
    setStatus('QR code generated successfully.', 'success');
  }

  function handleGenerate(event) {
    event.preventDefault();

    const value = input.value.trim();

    if (!value) {
      setStatus('Please enter a URL before generating the QR code.', 'error');
      return;
    }

    if (!isValidUrl(value)) {
      setStatus('Please enter a valid URL starting with http:// or https://.', 'error');
      return;
    }

    generateButton.disabled = true;
    clearButton.disabled = true;
    setStatus('Generating QR code…', 'neutral');

    window.setTimeout(() => {
      if (qrCodeInstance) {
        qrCodeInstance.clear();
      }

      createQrCode(value);
      generateButton.disabled = false;
      clearButton.disabled = false;
    }, 120);
  }

  downloadButton.addEventListener('click', () => {
    const canvas = previewArea.querySelector('canvas');
    if (!canvas) {
      setStatus('Generate a QR code before downloading the PNG file.', 'error');
      return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    const downloadLink = document.createElement('a');
    downloadLink.href = dataUrl;
    downloadLink.download = 'rajgov-calendar-qr-code.png';
    downloadLink.click();
  });

  clearButton.addEventListener('click', () => {
    resetGenerator();
  });

  form.addEventListener('submit', handleGenerate);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  showPlaceholder();
  setStatus('', 'neutral');
})();

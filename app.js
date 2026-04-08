// ===== STATE =====
let stream = null;
let patientData = null;
let tobaccoUse = false;
let alcoholUse = false;
let showGuide = true;
let mode = 'live';
let capturedImageData = null;
let screeningResult = null;
let sampleLoaded = false;

const video = document.getElementById('video');
const overlayCanvas = document.getElementById('overlayCanvas');
const ctx = overlayCanvas.getContext('2d');

// Generate screening ID
const screenId = 'SCN-' + Date.now().toString(36).toUpperCase();
document.getElementById('screenId').textContent = screenId;

// ===== PATIENT FORM =====
function setTobacco(val) {
  tobaccoUse = val;
  document.getElementById('rb-yes').classList.toggle('active', val);
  document.getElementById('rb-no').classList.toggle('active', !val);
}

function setAlcohol(val) {
  alcoholUse = val;
  document.getElementById('ra-yes').classList.toggle('active', val);
  document.getElementById('ra-no').classList.toggle('active', !val);
}

function savePatient() {
  const name = document.getElementById('patName').value.trim();
  const age = document.getElementById('patAge').value.trim();
  if (!name || !age) { alert('Please enter patient name and age.'); return; }

  patientData = {
    name, age,
    gender: document.getElementById('patGender').value || 'Not specified',
    tobacco: tobaccoUse,
    tobaccoType: document.getElementById('patTobType').value || 'N/A',
    alcohol: alcoholUse,
    complaint: document.getElementById('patComplaint').value || 'Routine screening',
    duration: document.getElementById('patDuration').value || 'N/A',
    date: new Date().toLocaleString()
  };

  document.getElementById('badgeName').textContent = name;
  document.getElementById('badgeInfo').textContent = `Age ${age} • ${patientData.gender} • Tobacco: ${tobaccoUse ? 'Yes' : 'No'}`;
  document.getElementById('patientBadge').classList.add('show');

  // Update steps
  document.getElementById('s1').classList.remove('active');
  document.getElementById('s1').classList.add('done');
  document.getElementById('s2').classList.add('active');

  document.getElementById('captureBtn').disabled = false;
}

// ===== CAMERA =====
async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } });
    video.srcObject = stream;
    video.style.display = 'block';
    document.getElementById('demoImg').style.display = 'none';
    document.getElementById('camPlaceholder').style.display = 'none';
    sampleLoaded = false;
    document.getElementById('modeBadge').textContent = '● LIVE';
    document.getElementById('modeBadge').className = 'camera-badge badge-live';
    requestAnimationFrame(drawGuide);
  } catch(e) {
    alert('Cannot access webcam. Please allow camera permissions or use Upload mode.');
  }
}

function stopCamera() {
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  video.style.display = 'none';
}

function switchMode(m) {
  mode = m;
  document.getElementById('tabLive').classList.toggle('active', m === 'live');
  document.getElementById('tabUpload').classList.toggle('active', m === 'upload');
  document.getElementById('liveModeControls').style.display = m === 'live' ? 'flex' : 'none';
  document.getElementById('uploadModeControls').classList.toggle('show', m === 'upload');
  document.getElementById('modeBadge').textContent = m === 'live' ? '● LIVE' : '◆ DEMO';
  document.getElementById('modeBadge').className = 'camera-badge ' + (m === 'live' ? 'badge-live' : 'badge-demo');
  if (m === 'upload' && stream) stopCamera();
}

// ===== GUIDE OVERLAY =====
function toggleGuide() { showGuide = !showGuide; }

function drawGuide() {
  const wrapper = document.getElementById('videoWrapper');
  overlayCanvas.width = wrapper.clientWidth;
  overlayCanvas.height = wrapper.clientHeight;
  ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

  if (showGuide) {
    const cx = overlayCanvas.width / 2;
    const cy = overlayCanvas.height / 2 + 10;
    const rw = overlayCanvas.width * 0.45;
    const rh = overlayCanvas.height * 0.35;

    // Mouth guide shape
    ctx.save();
    ctx.strokeStyle = 'rgba(59,130,246,0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Fill semi-transparent
    ctx.fillStyle = 'rgba(59,130,246,0.05)';
    ctx.fill();

    // Teeth guide
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    // Upper teeth line
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.6, cy - rh * 0.1);
    ctx.lineTo(cx + rw * 0.6, cy - rh * 0.1);
    ctx.stroke();
    // Lower teeth line
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.6, cy + rh * 0.1);
    ctx.lineTo(cx + rw * 0.6, cy + rh * 0.1);
    ctx.stroke();

    // Corner markers
    const corners = [[cx - rw, cy], [cx + rw, cy], [cx, cy - rh], [cx, cy + rh]];
    ctx.strokeStyle = 'rgba(59,130,246,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    corners.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Label
    ctx.fillStyle = 'rgba(59,130,246,0.8)';
    ctx.font = '12px DM Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('POSITION MOUTH HERE', cx, cy - rh - 12);
    ctx.restore();
  }

  if (stream || sampleLoaded) requestAnimationFrame(drawGuide);
}

// ===== IMAGE UPLOAD =====
function loadImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => showDemoImage(ev.target.result);
  reader.readAsDataURL(file);
}

// ===== SAMPLE IMAGES (generated via canvas - oral cavity representations) =====
function loadSample(idx) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const c = canvas.getContext('2d');

  // Dark background (oral cavity)
  c.fillStyle = '#1a0a0a';
  c.fillRect(0, 0, 640, 480);

  // Mouth shape
  c.fillStyle = '#3d0f0f';
  c.beginPath();
  c.ellipse(320, 240, 240, 160, 0, 0, Math.PI * 2);
  c.fill();

  // Pink tissue
  c.fillStyle = '#c45a5a';
  c.beginPath();
  c.ellipse(320, 240, 210, 140, 0, 0, Math.PI * 2);
  c.fill();

  // Tongue
  c.fillStyle = '#d0605a';
  c.beginPath();
  c.ellipse(320, 320, 130, 80, 0, 0, Math.PI);
  c.fill();

  // Teeth top
  c.fillStyle = '#f0ede0';
  for (let i = 0; i < 8; i++) {
    c.fillRect(180 + i * 36, 130, 32, 40);
    c.strokeStyle = '#c8c4b0';
    c.lineWidth = 1;
    c.strokeRect(180 + i * 36, 130, 32, 40);
  }
  // Teeth bottom
  for (let i = 0; i < 8; i++) {
    c.fillStyle = '#f0ede0';
    c.fillRect(183 + i * 36, 300, 30, 38);
    c.strokeStyle = '#c8c4b0';
    c.lineWidth = 1;
    c.strokeRect(183 + i * 36, 300, 30, 38);
  }

  if (idx === 0) {
    // Healthy - no lesions, healthy pink tissue
    c.fillStyle = 'rgba(255,255,255,0.05)';
    c.beginPath();
    c.ellipse(320, 240, 180, 120, 0, 0, Math.PI * 2);
    c.fill();
    // Normal tissue texture
    c.fillStyle = '#d46060';
    c.beginPath();
    c.ellipse(270, 220, 40, 25, -0.3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#d46060';
    c.beginPath();
    c.ellipse(370, 220, 40, 25, 0.3, 0, Math.PI * 2);
    c.fill();
  } else if (idx === 1) {
    // Leukoplakia - white patches (mild)
    c.fillStyle = 'rgba(255,255,220,0.75)';
    c.beginPath();
    c.ellipse(260, 220, 55, 30, -0.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,210,0.65)';
    c.beginPath();
    c.ellipse(380, 235, 40, 22, 0.3, 0, Math.PI * 2);
    c.fill();
    // Small additional patch
    c.fillStyle = 'rgba(250,248,200,0.6)';
    c.beginPath();
    c.ellipse(310, 270, 30, 15, 0, 0, Math.PI * 2);
    c.fill();
    // Borders
    c.strokeStyle = 'rgba(200,190,100,0.5)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(260, 220, 55, 30, -0.4, 0, Math.PI * 2);
    c.stroke();
  } else if (idx === 2) {
    // Erythroplakia - red patches (severe)
    c.fillStyle = 'rgba(220,50,50,0.85)';
    c.beginPath();
    c.ellipse(260, 215, 65, 38, -0.3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(200,30,30,0.8)';
    c.beginPath();
    c.ellipse(390, 230, 45, 28, 0.4, 0, Math.PI * 2);
    c.fill();
    // Irregular borders
    c.strokeStyle = 'rgba(255,80,80,0.7)';
    c.lineWidth = 2;
    c.setLineDash([4, 2]);
    c.beginPath();
    c.ellipse(260, 215, 65, 38, -0.3, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    // Dark center suggesting ulceration
    c.fillStyle = 'rgba(80,0,0,0.6)';
    c.beginPath();
    c.ellipse(260, 215, 25, 14, -0.3, 0, Math.PI * 2);
    c.fill();
  }

  showDemoImage(canvas.toDataURL());
}

function showDemoImage(src) {
  const img = document.getElementById('demoImg');
  img.src = src;
  img.style.display = 'block';
  video.style.display = 'none';
  document.getElementById('camPlaceholder').style.display = 'none';
  sampleLoaded = true;
  requestAnimationFrame(drawGuide);
}

// ===== AI ANALYSIS =====
function analyzeImage(imageData, sampleIdx) {
  // Simulated AI model with deterministic results for samples
  // In production: replace with TensorFlow.js model inference

  if (sampleIdx !== undefined) {
    if (sampleIdx === 0) return { risk: 'green', lesion: false, type: 'None', area: '0%', confidence: 96 };
    if (sampleIdx === 1) return { risk: 'yellow', lesion: true, type: 'Leukoplakia (white patch)', area: '~8–12%', confidence: 82 };
    if (sampleIdx === 2) return { risk: 'red', lesion: true, type: 'Erythroplakia (red patch)', area: '~15–20%', confidence: 91 };
  }

  // For real captures: analyze pixel data for color signatures
  const tmpCanvas = document.createElement('canvas');
  const tmpCtx = tmpCanvas.getContext('2d');
  const img = new Image();
  img.src = imageData;
  tmpCanvas.width = 640; tmpCanvas.height = 480;
  tmpCtx.drawImage(img, 0, 0, 640, 480);
  const data = tmpCtx.getImageData(150, 100, 340, 280).data;

  let whitish = 0, reddish = 0, total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2];
    total++;
    if (r > 200 && g > 190 && b > 170) whitish++;
    if (r > 160 && r > g * 1.5 && r > b * 1.5) reddish++;
  }

  const wRatio = whitish / total;
  const rRatio = reddish / total;

  if (rRatio > 0.12) return { risk: 'red', lesion: true, type: 'Suspected erythroplakia', area: `~${Math.round(rRatio * 100)}%`, confidence: Math.round(75 + Math.random() * 15) };
  if (wRatio > 0.15) return { risk: 'yellow', lesion: true, type: 'Suspected leukoplakia', area: `~${Math.round(wRatio * 60)}%`, confidence: Math.round(70 + Math.random() * 15) };
  return { risk: 'green', lesion: false, type: 'None', area: '0%', confidence: Math.round(88 + Math.random() * 10) };
}

// ===== CAPTURE & ANALYZE =====
let currentSampleIdx;

function captureAndAnalyze() {
  if (!patientData) { alert('Please save patient details first.'); return; }

  const wrapper = document.getElementById('videoWrapper');
  const w = wrapper.clientWidth;
  const h = wrapper.clientHeight;

  // Create capture canvas
  const captureCanvas = document.createElement('canvas');
  captureCanvas.width = w;
  captureCanvas.height = h;
  const cCtx = captureCanvas.getContext('2d');

  // Draw source
  if (stream && video.style.display !== 'none') {
    cCtx.drawImage(video, 0, 0, w, h);
    currentSampleIdx = undefined;
  } else if (document.getElementById('demoImg').style.display !== 'none') {
    cCtx.drawImage(document.getElementById('demoImg'), 0, 0, w, h);
    // detect which sample loaded if any
  } else {
    alert('No image available. Start webcam or load an image.'); return;
  }

  capturedImageData = captureCanvas.toDataURL('image/jpeg', 0.9);

  // Show analyzing overlay
  document.getElementById('analyzeOverlay').classList.add('show');

  setTimeout(() => {
    const result = analyzeImage(capturedImageData, currentSampleIdx);
    document.getElementById('analyzeOverlay').classList.remove('show');
    displayResults(result, captureCanvas);
  }, 2200);
}

// Override sample load to track idx
const origLoadSample = loadSample;
function loadSample(idx) {
  currentSampleIdx = idx;
  // Call the original implementation
  loadSampleImpl(idx);
}

function loadSampleImpl(idx) {
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 480;
  const c = canvas.getContext('2d');
  c.fillStyle = '#1a0a0a';
  c.fillRect(0,0,640,480);
  c.fillStyle = '#3d0f0f';
  c.beginPath(); c.ellipse(320,240,240,160,0,0,Math.PI*2); c.fill();
  c.fillStyle = '#c45a5a';
  c.beginPath(); c.ellipse(320,240,210,140,0,0,Math.PI*2); c.fill();
  c.fillStyle = '#d0605a';
  c.beginPath(); c.ellipse(320,320,130,80,0,0,Math.PI); c.fill();
  c.fillStyle = '#f0ede0';
  for(let i=0;i<8;i++){c.fillRect(180+i*36,130,32,40);c.strokeStyle='#c8c4b0';c.lineWidth=1;c.strokeRect(180+i*36,130,32,40);}
  for(let i=0;i<8;i++){c.fillStyle='#f0ede0';c.fillRect(183+i*36,300,30,38);c.strokeStyle='#c8c4b0';c.lineWidth=1;c.strokeRect(183+i*36,300,30,38);}
  if(idx===0){
    c.fillStyle='rgba(255,255,255,0.05)';c.beginPath();c.ellipse(320,240,180,120,0,0,Math.PI*2);c.fill();
    c.fillStyle='#d46060';c.beginPath();c.ellipse(270,220,40,25,-0.3,0,Math.PI*2);c.fill();
    c.fillStyle='#d46060';c.beginPath();c.ellipse(370,220,40,25,0.3,0,Math.PI*2);c.fill();
  } else if(idx===1){
    c.fillStyle='rgba(255,255,220,0.75)';c.beginPath();c.ellipse(260,220,55,30,-0.4,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(255,255,210,0.65)';c.beginPath();c.ellipse(380,235,40,22,0.3,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(250,248,200,0.6)';c.beginPath();c.ellipse(310,270,30,15,0,0,Math.PI*2);c.fill();
    c.strokeStyle='rgba(200,190,100,0.5)';c.lineWidth=1.5;c.beginPath();c.ellipse(260,220,55,30,-0.4,0,Math.PI*2);c.stroke();
  } else if(idx===2){
    c.fillStyle='rgba(220,50,50,0.85)';c.beginPath();c.ellipse(260,215,65,38,-0.3,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(200,30,30,0.8)';c.beginPath();c.ellipse(390,230,45,28,0.4,0,Math.PI*2);c.fill();
    c.strokeStyle='rgba(255,80,80,0.7)';c.lineWidth=2;c.setLineDash([4,2]);c.beginPath();c.ellipse(260,215,65,38,-0.3,0,Math.PI*2);c.stroke();c.setLineDash([]);
    c.fillStyle='rgba(80,0,0,0.6)';c.beginPath();c.ellipse(260,215,25,14,-0.3,0,Math.PI*2);c.fill();
  }
  showDemoImage(canvas.toDataURL());
}

// ===== DRAW BOUNDING BOXES =====
function drawAnnotations(sourceCanvas, result) {
  const rc = document.getElementById('resultCanvas');
  rc.width = sourceCanvas.width;
  rc.height = sourceCanvas.height;
  const rCtx = rc.getContext('2d');
  rCtx.drawImage(sourceCanvas, 0, 0);

  if (!result.lesion) return;

  const colors = { yellow: '#f5c842', red: '#f04040' };
  const color = colors[result.risk] || '#f5c842';

  // Draw bounding boxes based on result type
  rCtx.strokeStyle = color;
  rCtx.lineWidth = 2.5;

  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  if (result.risk === 'yellow') {
    rCtx.strokeRect(w * 0.28, h * 0.30, w * 0.20, h * 0.18);
    rCtx.strokeRect(w * 0.52, h * 0.32, w * 0.15, h * 0.14);
    rCtx.fillStyle = color;
    rCtx.font = 'bold 12px DM Mono, monospace';
    rCtx.fillText('LESION', w * 0.28, h * 0.30 - 5);
  } else if (result.risk === 'red') {
    rCtx.strokeStyle = '#f04040';
    rCtx.lineWidth = 3;
    rCtx.strokeRect(w * 0.25, h * 0.27, w * 0.25, h * 0.22);
    rCtx.strokeRect(w * 0.52, h * 0.30, w * 0.17, h * 0.16);
    rCtx.fillStyle = '#f04040';
    rCtx.font = 'bold 13px DM Mono, monospace';
    rCtx.fillText('HIGH-RISK', w * 0.25, h * 0.27 - 6);
    rCtx.fillText('LESION', w * 0.52, h * 0.30 - 6);
  }

  // Confidence label
  rCtx.fillStyle = 'rgba(0,0,0,0.7)';
  rCtx.fillRect(8, h - 30, 160, 22);
  rCtx.fillStyle = color;
  rCtx.font = '11px DM Mono, monospace';
  rCtx.fillText(`AI confidence: ${result.confidence}%`, 14, h - 15);
}

// ===== DISPLAY RESULTS =====
const riskConfig = {
  green: {
    label: 'LOW RISK — HEALTHY',
    title: 'No Abnormalities Found',
    msg: 'No visible lesions or suspicious areas detected. Routine follow-up recommended.',
    rec: '<strong>Recommendation:</strong> No immediate intervention required. Schedule routine oral health check in 6 months. Encourage good oral hygiene and tobacco-free lifestyle.'
  },
  yellow: {
    label: 'MODERATE RISK — CAUTION',
    title: 'Possible Pre-cancerous Lesion',
    msg: 'A potentially pre-cancerous lesion has been detected. Clinical evaluation is recommended.',
    rec: '<strong>Recommendation:</strong> Refer to an oral pathologist or maxillofacial surgeon within 2–4 weeks. Avoid tobacco and alcohol. A biopsy may be required for definitive diagnosis.'
  },
  red: {
    label: 'HIGH RISK — URGENT',
    title: 'High-Risk Lesion Detected',
    msg: 'A high-risk lesion has been detected. Urgent clinical evaluation and biopsy are strongly advised.',
    rec: '<strong>Recommendation:</strong> Urgent referral to oncology/oral surgery within 1 week. Cease all tobacco and alcohol immediately. Biopsy required for histopathological confirmation.'
  }
};

function displayResults(result, sourceCanvas) {
  screeningResult = result;

  // Step indicator
  document.getElementById('s2').classList.remove('active');
  document.getElementById('s2').classList.add('done');
  document.getElementById('s3').classList.add('active');

  // Hide empty
  document.getElementById('resultEmpty').style.display = 'none';

  // Risk card
  const cfg = riskConfig[result.risk];
  const card = document.getElementById('riskCard');
  card.className = 'risk-card show ' + result.risk;
  document.getElementById('riskLevel').textContent = cfg.label;
  document.getElementById('riskTitle').textContent = cfg.title;
  document.getElementById('riskMsg').textContent = cfg.msg;
  document.getElementById('confFill').style.width = result.confidence + '%';
  document.getElementById('confVal').textContent = result.confidence + '%';

  // Captured thumb
  drawAnnotations(sourceCanvas, result);
  document.getElementById('capturedThumb').classList.add('show');

  // Details
  const now = new Date().toLocaleString();
  document.getElementById('dLesion').textContent = result.lesion ? 'Yes' : 'No';
  document.getElementById('dType').textContent = result.type;
  document.getElementById('dArea').textContent = result.area;
  document.getElementById('dDate').textContent = now;
  document.getElementById('detailsTable').style.display = 'block';

  // Recommendation
  const recBox = document.getElementById('recBox');
  document.getElementById('recText').innerHTML = cfg.rec;
  recBox.classList.add('show');

  // Tobacco warning
  if (patientData && patientData.tobacco && result.lesion) {
    document.getElementById('tobaccoWarn').classList.add('show');
    document.getElementById('modalTobType').textContent = patientData.tobaccoType !== 'N/A' ? patientData.tobaccoType : 'tobacco';
    document.getElementById('tobaccoModal').classList.add('show');
  }

  // Actions
  document.getElementById('actionBtns').style.display = 'flex';
}

function closeModal() { document.getElementById('tobaccoModal').classList.remove('show'); }

// ===== PDF GENERATION =====
async function generatePDF() {
  if (!patientData || !screeningResult) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pw = 210; // page width
  const cfg = riskConfig[screeningResult.risk];
  const rColors = { green: [34, 201, 122], yellow: [245, 200, 66], red: [240, 64, 64] };
  const rc = rColors[screeningResult.risk];

  // Header bar
  doc.setFillColor(17, 23, 32);
  doc.rect(0, 0, pw, 30, 'F');
  doc.setTextColor(232, 237, 245);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('OralScan AI', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Pre-Cancer Screening Report', 14, 20);
  doc.text('CONFIDENTIAL — MEDICAL RECORD', pw - 14, 12, { align: 'right' });
  doc.text(patientData.date, pw - 14, 20, { align: 'right' });

  // Screening ID
  doc.setFillColor(26, 33, 48);
  doc.rect(0, 30, pw, 10, 'F');
  doc.setTextColor(107, 122, 144);
  doc.setFontSize(9);
  doc.text(`Screening ID: ${screenId}`, 14, 37);

  let y = 50;

  // Patient details section
  doc.setTextColor(60, 60, 80);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PATIENT INFORMATION', 14, y);
  y += 6;
  doc.setDrawColor(200, 200, 220);
  doc.line(14, y, pw - 14, y);
  y += 7;

  const fields = [
    ['Name', patientData.name],
    ['Age', patientData.age + ' years'],
    ['Gender', patientData.gender],
    ['Tobacco Use', patientData.tobacco ? `Yes (${patientData.tobaccoType})` : 'No'],
    ['Alcohol Use', patientData.alcohol ? 'Yes' : 'No'],
    ['Chief Complaint', patientData.complaint],
    ['Duration', patientData.duration],
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  fields.forEach(([k, v]) => {
    doc.setTextColor(107, 122, 144);
    doc.text(k + ':', 14, y);
    doc.setTextColor(40, 40, 60);
    doc.text(v, 70, y);
    y += 7;
  });

  y += 4;

  // Risk result section
  doc.setFillColor(...rc, 30);
  doc.roundedRect(14, y, pw - 28, 30, 3, 3, 'F');
  doc.setDrawColor(...rc);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, y, pw - 28, 30, 3, 3, 'D');
  doc.setTextColor(...rc);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(cfg.label, 22, y + 9);
  doc.setFontSize(14);
  doc.text(cfg.title, 22, y + 19);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 100);
  doc.text(cfg.msg, 22, y + 27, { maxWidth: pw - 44 });
  y += 38;

  // Image
  const rc2 = document.getElementById('resultCanvas');
  if (rc2.width > 0) {
    try {
      const imgData = rc2.toDataURL('image/jpeg', 0.85);
      const imgW = pw - 28;
      const imgH = imgW * (rc2.height / rc2.width);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 80);
      doc.text('CAPTURED IMAGE WITH AI ANNOTATIONS', 14, y);
      y += 5;
      doc.addImage(imgData, 'JPEG', 14, y, imgW, Math.min(imgH, 80));
      y += Math.min(imgH, 80) + 8;
    } catch(e) { console.warn('Could not embed image', e); }
  }

  // AI details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(60, 60, 80);
  doc.text('AI ANALYSIS DETAILS', 14, y);
  y += 6;
  doc.setDrawColor(200, 200, 220);
  doc.line(14, y, pw - 14, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const aiFields = [
    ['Lesion Detected', screeningResult.lesion ? 'Yes' : 'No'],
    ['Lesion Type', screeningResult.type],
    ['Affected Area', screeningResult.area],
    ['AI Confidence', screeningResult.confidence + '%'],
    ['Model', 'OralScan SimNet v1.0'],
  ];
  aiFields.forEach(([k, v]) => {
    doc.setTextColor(107, 122, 144);
    doc.text(k + ':', 14, y);
    doc.setTextColor(40, 40, 60);
    doc.text(v, 70, y);
    y += 7;
  });

  y += 4;

  // Recommendation
  doc.setFillColor(240, 245, 255);
  const recLines = doc.splitTextToSize('RECOMMENDATION: ' + cfg.rec.replace(/<[^>]+>/g, ''), pw - 34);
  doc.roundedRect(14, y, pw - 28, recLines.length * 6 + 10, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 120);
  doc.text(recLines, 20, y + 8);
  y += recLines.length * 6 + 16;

  // Tobacco warning
  if (patientData.tobacco && screeningResult.lesion) {
    doc.setFillColor(255, 240, 240);
    doc.setDrawColor(240, 64, 64);
    doc.roundedRect(14, y, pw - 28, 14, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(180, 30, 30);
    doc.text('WARNING: Tobacco use significantly increases oral cancer risk. Immediate cessation counselling required.', 20, y + 9, { maxWidth: pw - 40 });
    y += 20;
  }

  // Footer
  doc.setFillColor(17, 23, 32);
  doc.rect(0, 285, pw, 12, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(107, 122, 144);
  doc.text('This report is generated by AI-assisted screening and does not replace clinical diagnosis. Consult a qualified medical professional.', 14, 293);

  doc.save(`OralScan_${patientData.name.replace(/\s/g,'_')}_${screenId}.pdf`);
}

// ===== RESET =====
function resetScan() {
  document.getElementById('resultEmpty').style.display = 'flex';
  document.getElementById('riskCard').className = 'risk-card';
  document.getElementById('capturedThumb').className = 'captured-thumb';
  document.getElementById('tobaccoWarn').className = 'warning-box';
  document.getElementById('recBox').className = 'rec-box';
  document.getElementById('detailsTable').style.display = 'none';
  document.getElementById('actionBtns').style.display = 'none';
  document.getElementById('s2').classList.remove('done');
  document.getElementById('s3').classList.remove('active');
  screeningResult = null;
  capturedImageData = null;
}

// ===== CANVAS RESIZE =====
function resizeCanvas() {
  const wrapper = document.getElementById('videoWrapper');
  overlayCanvas.width = wrapper.clientWidth;
  overlayCanvas.height = wrapper.clientHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Initial: disable capture until patient saved
document.getElementById('captureBtn').disabled = true;

// Set default selections
setTobacco(false);
setAlcohol(false);

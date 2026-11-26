/* Free Image Editor — 100% client-side. No uploads, no server, no login. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var fileInput = $('fileInput'), dropZone = $('dropZone'), previewWrap = $('previewWrap');
  var previewCanvas = $('previewCanvas'), originalCanvas = $('originalCanvas');
  var cropOverlay = $('cropOverlay'), cropHint = $('cropHint');
  var statusEl = $('status'), fileInfo = $('fileInfo'), fileNameEl = $('fileName'), fileMetaEl = $('fileMeta');
  var compareBtn = $('compareBtn'), resetBtn = $('resetBtn');
  var rotateLeftBtn = $('rotateLeft'), rotateRightBtn = $('rotateRight');
  var flipHBtn = $('flipH'), flipVBtn = $('flipV');
  var resizeW = $('resizeW'), resizeH = $('resizeH'), keepAspect = $('keepAspect');
  var applyResizeBtn = $('applyResizeBtn'), origSizeEl = $('origSize');
  var bgRemoveBtn = $('bgRemoveBtn'), bgUndoBtn = $('bgUndoBtn');
  var formatSelect = $('formatSelect'), qualityInput = $('quality'), qualityVal = $('qualityVal');
  var downloadBtn = $('downloadBtn'), outputSizeEl = $('outputSize'), shareBtn = $('shareBtn');

  var state = {
    img: null, fileName: 'edited-image', fileSize: 0,
    crop: null, // {x,y,w,h} in source-image px, null = full image
    rotation: 0, // 0, 90, 180, 270
    flipH: false, flipV: false,
    outW: 0, outH: 0,
    preBgImg: null, preBgState: null,
    cropRatio: null, cropMode: false
  };

  var FILTERS = [
    { id: 'brightness', css: 'brightness', unit: '%', val: 'brightnessVal' },
    { id: 'contrast', css: 'contrast', unit: '%', val: 'contrastVal' },
    { id: 'saturation', css: 'saturate', unit: '%', val: 'saturationVal' },
    { id: 'grayscale', css: 'grayscale', unit: '%', val: 'grayscaleVal' },
    { id: 'blur', css: 'blur', unit: 'px', val: 'blurVal' }
  ];

  function setStatus(msg) { statusEl.textContent = msg || ''; }
  function formatBytes(n) {
    if (!n && n !== 0) return '—';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }
  function filterString() {
    return FILTERS.map(function (f) {
      return f.css + '(' + $(f.id).value + f.unit + ')';
    }).join(' ');
  }
  function croppedSize() {
    if (!state.img) return { w: 0, h: 0 };
    if (state.crop) return { w: state.crop.w, h: state.crop.h };
    return { w: state.img.naturalWidth, h: state.img.naturalHeight };
  }
  function rotatedSize() {
    var c = croppedSize();
    if (state.rotation === 90 || state.rotation === 270) return { w: c.h, h: c.w };
    return { w: c.w, h: c.h };
  }
  function syncResizeInputs() {
    var r = rotatedSize();
    resizeW.value = state.outW || r.w;
    resizeH.value = state.outH || r.h;
    origSizeEl.textContent = 'မူရင်းအရွယ်: ' + state.img.naturalWidth + ' × ' + state.img.naturalHeight +
      ' px  •  Crop ပြီးအရွယ်: ' + r.w + ' × ' + r.h + ' px';
  }

  function render() {
    if (!state.img) return;
    var c = croppedSize(), r = rotatedSize();
    var outW = state.outW || r.w, outH = state.outH || r.h;
    outW = Math.max(1, Math.min(8000, Math.round(outW)));
    outH = Math.max(1, Math.min(8000, Math.round(outH)));
    previewCanvas.width = outW; previewCanvas.height = outH;
    var ctx = previewCanvas.getContext('2d');
    ctx.clearRect(0, 0, outW, outH);
    ctx.filter = filterString();
    ctx.save();
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate(state.rotation * Math.PI / 180);
    ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
    var crop = state.crop || { x: 0, y: 0, w: state.img.naturalWidth, h: state.img.naturalHeight };
    var drawW = c.w * (outW / r.w), drawH = c.h * (outH / r.h);
    ctx.drawImage(state.img, crop.x, crop.y, crop.w, crop.h, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    ctx.filter = 'none';
    // Original canvas (for compare)
    originalCanvas.width = state.img.naturalWidth;
    originalCanvas.height = state.img.naturalHeight;
    originalCanvas.getContext('2d').drawImage(state.img, 0, 0);
    updateOutputSize();
  }

  var sizeTimer = null;
  function updateOutputSize() {
    clearTimeout(sizeTimer);
    sizeTimer = setTimeout(function () {
      var mime = formatSelect.value;
      var q = mime === 'image/png' ? undefined : qualityInput.value / 100;
      previewCanvas.toBlob(function (blob) {
        outputSizeEl.textContent = 'ထွက်မယ့်ဖိုင်အရွယ်အစား: ' + (blob ? formatBytes(blob.size) : '—') +
          ' (' + previewCanvas.width + ' × ' + previewCanvas.height + ' px)';
      }, mime, q);
    }, 250);
  }

  function setControlsEnabled(on) {
    [compareBtn, resetBtn, rotateLeftBtn, rotateRightBtn, flipHBtn, flipVBtn,
     resizeW, resizeH, applyResizeBtn, formatSelect, qualityInput, downloadBtn, bgRemoveBtn]
      .forEach(function (el) { el.disabled = !on; });
    FILTERS.forEach(function (f) { $(f.id).disabled = !on; });
    $('resetFiltersBtn').disabled = !on;
    $('clearCropBtn').disabled = false;
  }

  function loadFile(file) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      setStatus('⚠️ ပုံဖိုင်ပဲ ရွေးပေးပါ — Please choose an image file.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        state.img = img;
        state.fileName = (file.name || 'image').replace(/\.[^.]+$/, '') || 'edited-image';
        state.fileSize = file.size;
        state.crop = null; state.rotation = 0; state.flipH = false; state.flipV = false;
        state.preBgImg = null; state.preBgState = null; bgUndoBtn.disabled = true;
        state.outW = img.naturalWidth; state.outH = img.naturalHeight;
        FILTERS.forEach(function (f) {
          $(f.id).value = (f.id === 'brightness' || f.id === 'contrast' || f.id === 'saturation') ? 100 : 0;
          $(f.val).textContent = $(f.id).value + f.unit;
        });
        qualityInput.value = 90; qualityVal.textContent = '90%';
        document.querySelector('.drop-inner').classList.add('hidden');
        previewWrap.classList.remove('hidden');
        fileInfo.classList.remove('hidden');
        fileNameEl.textContent = '📄 ' + file.name;
        fileMetaEl.textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' px • ' + formatBytes(file.size);
        setControlsEnabled(true);
        syncResizeInputs();
        render();
        setStatus('✅ ပုံတင်ပြီးပါပြီ — အောက်က tool တွေနဲ့ ပြင်လို့ရပါပြီ။');
      };
      img.onerror = function () { setStatus('⚠️ ဒီပုံကို ဖွင့်လို့မရဘူး — Could not open this image.'); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener('change', function () { loadFile(fileInput.files[0]); });
  dropZone.addEventListener('click', function (e) {
    if (!state.img && e.target !== fileInput) fileInput.click();
  });
  dropZone.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && !state.img) { e.preventDefault(); fileInput.click(); }
  });
  ['dragover', 'dragenter'].forEach(function (ev) {
    dropZone.addEventListener(ev, function (e) { e.preventDefault(); dropZone.classList.add('drag'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    dropZone.addEventListener(ev, function (e) { e.preventDefault(); dropZone.classList.remove('drag'); });
  });
  dropZone.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
  });
  // Paste from clipboard
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData || window.clipboardData).items;
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image/') === 0) { loadFile(items[i].getAsFile()); break; }
    }
  });

  // Compare: hold to see original
  function showOriginal(on) {
    previewCanvas.classList.toggle('hidden', on);
    originalCanvas.classList.toggle('hidden', !on);
  }
  compareBtn.addEventListener('pointerdown', function () { showOriginal(true); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
    compareBtn.addEventListener(ev, function () { showOriginal(false); });
  });

  resetBtn.addEventListener('click', function () {
    if (!state.img) return;
    state.crop = null; state.rotation = 0; state.flipH = false; state.flipV = false;
    state.outW = state.img.naturalWidth; state.outH = state.img.naturalHeight;
    FILTERS.forEach(function (f) {
      $(f.id).value = (f.id === 'brightness' || f.id === 'contrast' || f.id === 'saturation') ? 100 : 0;
      $(f.val).textContent = $(f.id).value + f.unit;
    });
    syncResizeInputs(); render(); setStatus('↺ အားလုံး မူရင်းအတိုင်း ပြန်ထားပါပြီ။');
  });
  $('resetFiltersBtn').addEventListener('click', function () {
    FILTERS.forEach(function (f) {
      $(f.id).value = (f.id === 'brightness' || f.id === 'contrast' || f.id === 'saturation') ? 100 : 0;
      $(f.val).textContent = $(f.id).value + f.unit;
    });
    render();
  });
  FILTERS.forEach(function (f) {
    $(f.id).addEventListener('input', function () {
      $(f.val).textContent = $(f.id).value + f.unit;
      render();
    });
  });

  rotateRightBtn.addEventListener('click', function () {
    state.rotation = (state.rotation + 90) % 360;
    var r = rotatedSize(); state.outW = r.w; state.outH = r.h;
    syncResizeInputs(); render();
  });
  rotateLeftBtn.addEventListener('click', function () {
    state.rotation = (state.rotation + 270) % 360;
    var r = rotatedSize(); state.outW = r.w; state.outH = r.h;
    syncResizeInputs(); render();
  });
  flipHBtn.addEventListener('click', function () { state.flipH = !state.flipH; render(); });
  flipVBtn.addEventListener('click', function () { state.flipV = !state.flipV; render(); });

  // Resize
  resizeW.addEventListener('input', function () {
    if (!keepAspect.checked || !state.img) return;
    var r = rotatedSize();
    var w = parseInt(resizeW.value, 10);
    if (w > 0) resizeH.value = Math.round(w * r.h / r.w);
  });
  resizeH.addEventListener('input', function () {
    if (!keepAspect.checked || !state.img) return;
    var r = rotatedSize();
    var h = parseInt(resizeH.value, 10);
    if (h > 0) resizeW.value = Math.round(h * r.w / r.h);
  });
  applyResizeBtn.addEventListener('click', function () {
    var w = parseInt(resizeW.value, 10), h = parseInt(resizeH.value, 10);
    if (!w || !h || w < 1 || h < 1) { setStatus('⚠️ Width/Height မှန်အောင်ရိုက်ပေးပါ။'); return; }
    state.outW = w; state.outH = h; render();
    setStatus('✅ Size ' + w + ' × ' + h + ' px ချမှတ်ပြီးပါပြီ။');
  });

  // ---- Crop: drag on preview, inverse-transform back to source coords ----
  var drag = null;
  function canvasRect() { return previewCanvas.getBoundingClientRect(); }
  function wrapRect() { return previewWrap.getBoundingClientRect(); }
  function outputPointToCropped(ox, oy) {
    var r = rotatedSize(), c = croppedSize();
    var rx = ox * r.w / previewCanvas.width, ry = oy * r.h / previewCanvas.height;
    var dx = rx - r.w / 2, dy = ry - r.h / 2;
    var rad = state.rotation * Math.PI / 180;
    var x1 = dx * Math.cos(rad) + dy * Math.sin(rad);
    var y1 = -dx * Math.sin(rad) + dy * Math.cos(rad);
    if (state.flipH) x1 = -x1;
    if (state.flipV) y1 = -y1;
    return { x: x1 + c.w / 2, y: y1 + c.h / 2 };
  }
  function setOverlay(x, y, w, h) {
    var wr = wrapRect(), cr = canvasRect();
    cropOverlay.style.left = (cr.left - wr.left + x) + 'px';
    cropOverlay.style.top = (cr.top - wr.top + y) + 'px';
    cropOverlay.style.width = w + 'px';
    cropOverlay.style.height = h + 'px';
    cropOverlay.classList.remove('hidden');
  }
  previewWrap.addEventListener('pointerdown', function (e) {
    if (!state.img || !state.cropMode) return;
    e.preventDefault();
    var cr = canvasRect();
    drag = { x0: e.clientX - cr.left, y0: e.clientY - cr.top, x1: e.clientX - cr.left, y1: e.clientY - cr.top };
    previewWrap.setPointerCapture(e.pointerId);
  });
  previewWrap.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var cr = canvasRect();
    drag.x1 = Math.max(0, Math.min(cr.width, e.clientX - cr.left));
    drag.y1 = Math.max(0, Math.min(cr.height, e.clientY - cr.top));
    var x = Math.min(drag.x0, drag.x1), y = Math.min(drag.y0, drag.y1);
    var w = Math.abs(drag.x1 - drag.x0), h = Math.abs(drag.y1 - drag.y0);
    if (state.cropRatio && w > 0) {
      h = w / state.cropRatio;
      if (y + h > cr.height) { h = cr.height - y; w = h * state.cropRatio; }
    }
    drag.w = w; drag.h = h; drag.x = x; drag.y = y;
    setOverlay(x, y, w, h);
  });
  previewWrap.addEventListener('pointerup', function () {
    if (!drag) return;
    var d = drag; drag = null;
    cropOverlay.classList.add('hidden');
    if (!d.w || d.w < 8 || !d.h || d.h < 8) return;
    var cr = canvasRect();
    var sx = previewCanvas.width / cr.width, sy = previewCanvas.height / cr.height;
    var p1 = outputPointToCropped(d.x * sx, d.y * sy);
    var p2 = outputPointToCropped((d.x + d.w) * sx, (d.y + d.h) * sy);
    var base = state.crop || { x: 0, y: 0, w: state.img.naturalWidth, h: state.img.naturalHeight };
    var nx = base.x + Math.min(p1.x, p2.x), ny = base.y + Math.min(p1.y, p2.y);
    var nw = Math.abs(p2.x - p1.x), nh = Math.abs(p2.y - p1.y);
    nx = Math.max(0, Math.min(base.x + base.w - 1, nx));
    ny = Math.max(0, Math.min(base.y + base.h - 1, ny));
    nw = Math.max(1, Math.min(base.x + base.w - nx, nw));
    nh = Math.max(1, Math.min(base.y + base.h - ny, nh));
    state.crop = { x: Math.round(nx), y: Math.round(ny), w: Math.round(nw), h: Math.round(nh) };
    var r = rotatedSize(); state.outW = r.w; state.outH = r.h;
    syncResizeInputs(); render();
    setStatus('✅ Crop လုပ်ပြီးပါပြီ (' + state.crop.w + ' × ' + state.crop.h + ' px)။');
  });
  document.querySelectorAll('[data-ratio]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-ratio]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var v = btn.getAttribute('data-ratio');
      state.cropRatio = v === 'free' ? null : (function () {
        var p = v.split(':'); return parseFloat(p[0]) / parseFloat(p[1]);
      })();
      state.cropMode = true;
      cropHint.classList.remove('hidden');
      setStatus('✂️ Crop mode ဖွင့်ထားတယ် — ပုံပေါ်မှာ ဆွဲပြီး ဖြတ်ပါ။');
      setTimeout(function () { cropHint.classList.add('hidden'); }, 4000);
    });
  });
  $('clearCropBtn').addEventListener('click', function () {
    if (!state.img) return;
    state.crop = null; state.cropMode = false;
    document.querySelectorAll('[data-ratio]').forEach(function (b) { b.classList.remove('active'); });
    var r = rotatedSize(); state.outW = r.w; state.outH = r.h;
    syncResizeInputs(); render(); setStatus('Crop ဖျက်ပြီးပါပြီ။');
  });

  // ---- Background removal (CDN, graceful fallback) ----
  bgRemoveBtn.addEventListener('click', function () {
    if (!state.img) return;
    setStatus('⏳ Background ဖျက်နေပါတယ်… (အင်တာနက်လိုပါတယ်)');
    bgRemoveBtn.disabled = true;
    previewCanvas.toBlob(function (blob) {
      if (!blob) { setStatus('⚠️ Background ဖျက်လို့မရဘူး — ပုံကို ပြန်တင်ကြည့်ပါ။'); bgRemoveBtn.disabled = false; return; }
      // Dynamic import so a CDN failure never breaks the rest of the page.
      var load = new Function('return import("https://cdn.jsdelivr.net/npm/@imgly/background-removal-browser@1.7.0/dist/index.mjs")');
      load().then(function (mod) {
        var fn = mod.removeBackground || (mod.default && mod.default.removeBackground);
        if (typeof fn !== 'function') throw new Error('removeBackground not found');
        return fn(blob);
      }).then(function (outBlob) {
        return new Promise(function (resolve, reject) {
          var url = URL.createObjectURL(outBlob);
          var img = new Image();
          img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
          img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('result image failed')); };
          img.src = url;
        });
      }).then(function (img) {
        state.preBgImg = state.img;
        state.preBgState = { crop: state.crop, rotation: state.rotation, flipH: state.flipH, flipV: state.flipV };
        state.img = img; state.crop = null; state.rotation = 0; state.flipH = false; state.flipV = false;
        state.outW = img.naturalWidth; state.outH = img.naturalHeight;
        bgUndoBtn.disabled = false;
        syncResizeInputs(); render();
        setStatus('✅ Background ဖျက်ပြီးပါပြီ — PNG နဲ့ သိမ်းရင် အကြည်ဖြစ်ပါမယ်။');
      }).catch(function (err) {
        setStatus('⚠️ Background ဖျက်လို့မရဘူး — အင်တာနက်ရှိမရှိ စစ်ပါ၊ ဒါမှမဟုတ် နောက်မှပြန်လုပ်ပါ။ ပုံမပျက်ပါဘူး။ (' + (err && err.message ? err.message : 'CDN error') + ')');
      }).finally(function () { bgRemoveBtn.disabled = false; });
    }, 'image/png');
  });
  bgUndoBtn.addEventListener('click', function () {
    if (!state.preBgImg) return;
    state.img = state.preBgImg;
    if (state.preBgState) {
      state.crop = state.preBgState.crop; state.rotation = state.preBgState.rotation;
      state.flipH = state.preBgState.flipH; state.flipV = state.preBgState.flipV;
    }
    state.preBgImg = null; bgUndoBtn.disabled = true;
    var r = rotatedSize(); state.outW = r.w; state.outH = r.h;
    syncResizeInputs(); render(); setStatus('Background မဖျက်ခင်ပုံ ပြန်ယူပြီးပါပြီ။');
  });

  // ---- Download ----
  qualityInput.addEventListener('input', function () {
    qualityVal.textContent = qualityInput.value + '%';
    updateOutputSize();
  });
  formatSelect.addEventListener('change', updateOutputSize);
  downloadBtn.addEventListener('click', function () {
    if (!state.img) return;
    var mime = formatSelect.value;
    var ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
    var q = mime === 'image/png' ? undefined : qualityInput.value / 100;
    previewCanvas.toBlob(function (blob) {
      if (!blob) { setStatus('⚠️ Download လုပ်လို့မရဘူး — ပြန်လုပ်ကြည့်ပါ။'); return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = state.fileName + '-edited.' + ext;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      setStatus('✅ Download ပြီးပါပြီ — ' + a.download + ' (' + formatBytes(blob.size) + ')');
    }, mime, q);
  });

  // ---- Share ----
  shareBtn.addEventListener('click', function () {
    var url = window.location.href;
    function done() { setStatus('✅ Link ကူးပြီးပါပြီ — Share လို့ရပါပြီ!'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
    } else { fallbackCopy(url); done(); }
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove();
  }
})();

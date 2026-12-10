
// =============================================================================
// محرك التصدير والمشاركة والفرز الموحد لجميع صفحات المنظومة (V23 Universal Engine)
// =============================================================================
if (typeof window.getCurrentActorName !== 'function') {
  window.getCurrentActorName = function () {
    if (typeof currentLoggedInUser !== 'undefined' && currentLoggedInUser && currentLoggedInUser.Username) return currentLoggedInUser.Username;
    try {
      const u = JSON.parse(sessionStorage.getItem('rmf_user') || localStorage.getItem('rmf_user_persist') || 'null');
      if (u && u.Username) return u.Username;
    } catch (e) {}
    return 'Admin';
  };
}

if (typeof window.getRmfSessionToken !== 'function') {
  window.getRmfSessionToken = function () {
    try { return sessionStorage.getItem('rmf_session_token') || localStorage.getItem('rmf_session_token_persist') || ''; } catch (e) { return ''; }
  };
}

window.isMobileAppOrDevice = function () {
  const ua = navigator.userAgent || '';
  const isTouchMobile = /Android|iPhone|iPad|iPod|WebView|wv|Capacitor|Cordova|Mobile/i.test(ua);
  const isLocalhostApp = (window.location && window.location.hostname === 'localhost');
  return isTouchMobile || isLocalhostApp;
};

window.rmfWithDesktopWidth = async function (el, fn, targetWidth = '840px') {
  if (!el) return await fn();
  const prevWidth = el.style.width;
  const prevMaxWidth = el.style.maxWidth;
  const prevMinWidth = el.style.minWidth;
  const prevMargin = el.style.margin;
  el.classList.add('rmf-capturing-clean');
  el.style.width = targetWidth;
  el.style.maxWidth = targetWidth;
  el.style.minWidth = targetWidth;
  el.style.margin = '0 auto';
  await new Promise(r => setTimeout(r, 100));
  try {
    return await fn();
  } finally {
    el.classList.remove('rmf-capturing-clean');
    el.style.width = prevWidth;
    el.style.maxWidth = prevMaxWidth;
    el.style.minWidth = prevMinWidth;
    el.style.margin = prevMargin;
  }
};

window.rmfDataUrlToFile = function (dataUrl, filename, mimeType) {
  try {
    const parts = dataUrl.split(',');
    const mime = mimeType || (parts[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], filename, { type: mime });
  } catch (e) {
    return null;
  }
};

window.rmfShareFilesNative = async function (files, titleText) {
  try {
    if (navigator.canShare && navigator.canShare({ files: files })) {
      await navigator.share({
        files: files,
        title: titleText || 'تقرير إدارة السلامة والمطابقة',
        text: titleText || 'مرفق التقرير الصادر من نظام إدارة السلامة والمطابقة بمطار مرسى علم الدولي'
      });
      return true;
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return true;
  }
  return false;
};

window.rmfShowExportModal = function (items, modalTitle) {
  let old = document.getElementById('rmf-mobile-export-modal');
  if (old) old.remove();

  const overlay = document.createElement('div');
  overlay.id = 'rmf-mobile-export-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,15,35,0.82);z-index:999999;display:flex;justify-content:center;align-items:center;padding:12px;direction:rtl;font-family:Cairo,sans-serif;';

  const isMulti = items.length > 1;
  const isPdf = items.length === 1 && items[0].mimeType === 'application/pdf';

  let cardsHtml = items.map((it, idx) => {
    const previewHtml = it.mimeType === 'application/pdf'
      ? `<div style="padding:25px;background:#fff5f5;border:1.5px dashed #dc3545;border-radius:8px;text-align:center;margin:10px 0;">
           <i class="fa-solid fa-file-pdf" style="font-size:3.2rem;color:#dc3545;margin-bottom:8px;"></i>
           <div style="font-weight:900;color:#003366;font-size:0.95rem;direction:ltr;">${it.filename}</div>
           <div style="font-size:0.8rem;color:#555;margin-top:4px;">ملف PDF جاهز للحفظ أو المشاركة على الهاتف</div>
         </div>`
      : `<div style="margin:8px 0;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#f8fafc;text-align:center;">
           <img src="${it.dataUrl}" alt="${it.filename}" style="max-width:100%;max-height:${isMulti ? '260px' : '52vh'};object-fit:contain;display:block;margin:0 auto;">
         </div>`;

    return `
      <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:12px;background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-weight:bold;color:#003366;font-size:0.85rem;direction:ltr;">${it.filename}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="rmf-exp-share-one" data-idx="${idx}" style="background:#28a745;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-weight:bold;font-size:0.82rem;cursor:pointer;font-family:Cairo,sans-serif;">
              <i class="fa-solid fa-share-nodes"></i> مشاركة / حفظ
            </button>
            <a href="${it.dataUrl}" download="${it.filename}" style="background:#003366;color:#fff;text-decoration:none;padding:6px 12px;border-radius:6px;font-weight:bold;font-size:0.82rem;display:inline-flex;align-items:center;gap:5px;">
              <i class="fa-solid fa-download"></i> تنزيل
            </a>
          </div>
        </div>
        ${previewHtml}
      </div>
    `;
  }).join('');

  overlay.innerHTML = `
    <div style="background:#f8fafc;width:100%;max-width:640px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,0.4);">
      <div style="background:#003366;color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:1rem;font-weight:900;"><i class="fa-solid fa-file-export"></i> ${modalTitle || 'تصدير وحفظ التقرير'}</h3>
        <button type="button" id="rmf-exp-close-btn" style="background:rgba(255,255,255,0.2);color:#fff;border:none;width:32px;height:32px;border-radius:50%;font-size:1.2rem;cursor:pointer;">&times;</button>
      </div>
      <div style="padding:12px 14px;overflow-y:auto;flex:1;">
        <div style="background:#e8f4fd;border-right:4px solid #003366;padding:8px 12px;border-radius:6px;font-size:0.82rem;color:#003366;font-weight:bold;margin-bottom:10px;">
          ${isPdf
            ? 'اضغط على (مشاركة / حفظ) لإرسال الملف أو حفظه في مدير الملفات، أو اضغط (تنزيل).'
            : 'اضغط على (مشاركة / حفظ) لحفظ الصورة في الهاتف أو إرسالها عبر واتساب، أو اضغط مطولاً على الصورة واختر (حفظ الصورة).'}
        </div>
        ${isMulti ? `<div style="margin-bottom:12px;text-align:center;">
          <button type="button" id="rmf-exp-share-all" style="background:#e67e22;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:900;font-size:0.92rem;cursor:pointer;width:100%;font-family:Cairo,sans-serif;">
            <i class="fa-solid fa-share-from-square"></i> مشاركة وحفظ جميع الصفحات (${items.length} صفحات) دفعة واحدة
          </button>
        </div>` : ''}
        ${cardsHtml}
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.getElementById('rmf-exp-close-btn').onclick = () => overlay.remove();
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelectorAll('.rmf-exp-share-one').forEach(btn => {
    btn.addEventListener('click', async () => {
      const i = Number(btn.getAttribute('data-idx'));
      const it = items[i];
      const f = window.rmfDataUrlToFile(it.dataUrl, it.filename, it.mimeType);
      if (f) {
        const ok = await window.rmfShareFilesNative([f], it.filename);
        if (!ok) alert('اضغط على زر (تنزيل) الأزرق أو اضغط مطولاً على الصورة لحفظها في الاستوديو.');
      }
    });
  });

  const shareAllBtn = document.getElementById('rmf-exp-share-all');
  if (shareAllBtn) {
    shareAllBtn.addEventListener('click', async () => {
      const allFiles = items.map(it => window.rmfDataUrlToFile(it.dataUrl, it.filename, it.mimeType)).filter(Boolean);
      if (allFiles.length > 0) {
        const ok = await window.rmfShareFilesNative(allFiles, modalTitle || 'صفحات التقرير');
        if (!ok) alert('يمكنك مشاركة أو تنزيل كل صفحة من الأزرار أدناه.');
      }
    });
  }
};

window.rmfUploadAndDownloadOnMobile = async function (dataUrl, filename, mimeType) {
  if (!navigator.onLine) return false;
  try {
    const apiEndpoint = window.API_URL || (typeof API_URL !== 'undefined' ? API_URL : '');
    if (!apiEndpoint) return false;
    const res = await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'saveExportedFile',
        sessionToken: window.getRmfSessionToken(),
        performedBy: window.getCurrentActorName(),
        fileName: filename,
        mimeType: mimeType,
        fileData: dataUrl
      })
    });
    const json = await res.json();
    if (json && json.status === 'success' && json.downloadUrl) {
      window.location.href = json.downloadUrl;
      return true;
    }
  } catch (e) {
    console.warn('Mobile Drive export fallback:', e);
  }
  return false;
};

window.rmfExportCanvas = async function (canvas, filename, titleAr) {
  const dataUrl = canvas.toDataURL('image/png');
  if (!window.isMobileAppOrDevice()) {
    await new Promise(resolve => {
      canvas.toBlob(blob => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); resolve(); }, 800);
        } else {
          resolve();
        }
      }, 'image/png');
    });
    return;
  }
  const okDrive = await window.rmfUploadAndDownloadOnMobile(dataUrl, filename, 'image/png');
  if (!okDrive) {
    const file = window.rmfDataUrlToFile(dataUrl, filename, 'image/png');
    if (file) await window.rmfShareFilesNative([file], titleAr || filename);
    window.rmfShowExportModal([{ dataUrl: dataUrl, filename: filename, mimeType: 'image/png' }], titleAr || filename);
  }
};

window.rmfExportMultiPages = async function (pageItems, titleAr) {
  if (!window.isMobileAppOrDevice()) {
    for (let i = 0; i < pageItems.length; i++) {
      const it = pageItems[i];
      await new Promise(resolve => {
        it.canvas.toBlob(blob => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = it.filename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); resolve(); }, 500);
          } else {
            resolve();
          }
        }, 'image/png');
      });
    }
    return;
  }
  const modalItems = pageItems.map(it => ({
    dataUrl: it.canvas.toDataURL('image/png'),
    filename: it.filename,
    mimeType: 'image/png'
  }));
  window.rmfShowExportModal(modalItems, titleAr || 'صفحات التقرير');
};

window.rmfExportElementToPdf = async function (element, filename, opt, titleAr) {
  if (!element) return;

  const isLandscape = opt && opt.jsPDF && opt.jsPDF.orientation === 'landscape';
  const targetWidth = isLandscape ? '1100px' : '840px';
  const orientation = isLandscape ? 'landscape' : 'portrait';
  const pdfW = isLandscape ? 297 : 210;
  const pdfH = isLandscape ? 210 : 297;
  const margin = 6;
  const usableW = pdfW - margin * 2;
  const usableH = pdfH - margin * 2;
  const captureScale = window.isMobileAppOrDevice() ? 1.75 : 2;

  await window.rmfWithDesktopWidth(element, async () => {
    const JsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    let pdf = null;
    if (JsPDFCtor) {
      pdf = new JsPDFCtor({ orientation: orientation, unit: 'mm', format: 'a4', compress: true });
    } else {
      pdf = await html2pdf().set({ jsPDF: { orientation: orientation, unit: 'mm', format: 'a4' } }).from(document.createElement('div')).toPdf().get('pdf');
    }

    // في حال وجود صفحات مقسمة مسبقاً (.mr-page أو .gr-page)
    const explicitPages = element.querySelectorAll('.mr-page, .gr-page');
    if (explicitPages && explicitPages.length > 0) {
      for (let i = 0; i < explicitPages.length; i++) {
        const pageCvs = await html2canvas(explicitPages[i], {
          scale: captureScale,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false
        });
        const imgData = pageCvs.toDataURL('image/jpeg', 0.96);
        let drawW = usableW;
        let drawH = (pageCvs.height * drawW) / pageCvs.width;
        if (drawH > usableH) {
          drawH = usableH;
          drawW = (pageCvs.width * drawH) / pageCvs.height;
        }
        if (i > 0) pdf.addPage('a4', orientation);
        pdf.addImage(imgData, 'JPEG', (pdfW - drawW) / 2, margin, drawW, drawH, undefined, 'FAST');
      }
    } else {
      // قياس إحداثيات كل صف جدول وعنوان قسم لتجنب قص أي صف في منتصفه بين صفحتين
      const elRect = element.getBoundingClientRect();
      const avoidBoxes = [];
      element.querySelectorAll('tr, .pdf-sec-hdr, .pdf-keep-block').forEach(node => {
        const r = node.getBoundingClientRect();
        if (r.height > 0 && r.height < 350) {
          avoidBoxes.push({
            top: (r.top - elRect.top) * captureScale,
            bottom: (r.bottom - elRect.top) * captureScale
          });
        }
      });

      const fullCvs = await html2canvas(element, {
        scale: captureScale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: isLandscape ? 1160 : 900
      });

      const maxSliceH = Math.floor(fullCvs.width * (usableH / usableW));
      let curY = 0;
      let pageIdx = 0;

      while (curY < fullCvs.height - 2) {
        let idealCutY = curY + maxSliceH;
        let cutY = idealCutY;

        if (idealCutY >= fullCvs.height) {
          cutY = fullCvs.height;
        } else {
          // البحث عن أي صف يتقاطع مع خط القطع وتقديم القطع ليصبح قبله مباشرة
          let snappedY = idealCutY;
          for (const box of avoidBoxes) {
            if (box.top < idealCutY && box.bottom > idealCutY) {
              if ((box.top - curY) > maxSliceH * 0.35 && box.top < snappedY) {
                snappedY = Math.floor(box.top) - 2;
              }
            }
          }
          cutY = snappedY > curY + 40 ? snappedY : idealCutY;
        }

        const sliceH = Math.max(1, cutY - curY);
        const sliceCvs = document.createElement('canvas');
        sliceCvs.width = fullCvs.width;
        sliceCvs.height = sliceH;
        const sCtx = sliceCvs.getContext('2d');
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, sliceCvs.width, sliceCvs.height);
        sCtx.drawImage(fullCvs, 0, curY, fullCvs.width, sliceH, 0, 0, fullCvs.width, sliceH);

        const sliceImg = sliceCvs.toDataURL('image/jpeg', 0.96);
        const drawH = (sliceH / fullCvs.width) * usableW;

        if (pageIdx > 0) pdf.addPage('a4', orientation);
        pdf.addImage(sliceImg, 'JPEG', margin, margin, usableW, drawH, undefined, 'FAST');

        curY = cutY;
        pageIdx++;
      }
    }

    if (!window.isMobileAppOrDevice()) {
      pdf.save(filename);
      return;
    }

    const pdfBlob = pdf.output('blob');
    const dataUrl = await new Promise(res => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(pdfBlob);
    });
    const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
    await window.rmfShareFilesNative([pdfFile], titleAr || filename);
    window.rmfShowExportModal([{ dataUrl: dataUrl, filename: filename, mimeType: 'application/pdf' }], titleAr || filename);
  }, targetWidth);
};

window.rmfExportJsPdfInstance = async function (pdfInstance, filename, titleAr) {
  if (!window.isMobileAppOrDevice()) {
    pdfInstance.save(filename);
    return;
  }
  const pdfBlob = pdfInstance.output('blob');
  const dataUrl = await new Promise(res => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.readAsDataURL(pdfBlob);
  });
  const okDrive = await window.rmfUploadAndDownloadOnMobile(dataUrl, filename, 'application/pdf');
  if (!okDrive) {
    const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
    await window.rmfShareFilesNative([pdfFile], titleAr || filename);
    window.rmfShowExportModal([{ dataUrl: dataUrl, filename: filename, mimeType: 'application/pdf' }], titleAr || filename);
  }
};

window.rmfExportPdfBytes = async function (byteNumbers, filename, titleAr) {
  const blob = new Blob([byteNumbers], { type: 'application/pdf' });
  if (!window.isMobileAppOrDevice()) {
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { try { document.body.removeChild(a); URL.revokeObjectURL(blobUrl); } catch (e) {} }, 1000);
    return;
  }
  const dataUrl = await new Promise(res => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.readAsDataURL(blob);
  });
  const pdfFile = new File([blob], filename, { type: 'application/pdf' });
  await window.rmfShareFilesNative([pdfFile], titleAr || filename);
  window.rmfShowExportModal([{ dataUrl: dataUrl, filename: filename, mimeType: 'application/pdf' }], titleAr || filename);
};

// =============================================================================
// محرك الفرز الذكي الموحد لرؤوس جميع الجداول في المنظومة (Universal Table Sort)
// =============================================================================
window.initRmfUniversalTableSort = function () {
  const skipHeaders = ['إجراء', 'الإجراء', 'حذف', 'المستند', 'تعديل', 'عرض'];

  function parseCellSortValue(rawText) {
    const clean = String(rawText || '').replace(/^#\d+\s*/, '').trim();
    if (!clean || clean === '-') return { type: 'empty', val: '' };

    const isoMatch = clean.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (isoMatch) {
      return { type: 'num', val: Number(`${isoMatch[1]}${isoMatch[2].padStart(2, '0')}${isoMatch[3].padStart(2, '0')}`) };
    }
    const dmyMatch = clean.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (dmyMatch) {
      return { type: 'num', val: Number(`${dmyMatch[3]}${dmyMatch[2].padStart(2, '0')}${dmyMatch[1].padStart(2, '0')}`) };
    }

    const qMatch = clean.match(/^Q([1-4])$/i);
    if (qMatch) return { type: 'num', val: Number(qMatch[1]) };

    if (clean.includes('سليم 100%')) return { type: 'num', val: 0 };
    const numMatch = clean.match(/^-?\d+(?:\.\d+)?/);
    if (numMatch && !clean.includes(':')) {
      return { type: 'num', val: parseFloat(numMatch[0]) };
    }

    return { type: 'str', val: clean.toLowerCase() };
  }

  function attachSortToTable(table) {
    if (!table || table.closest('[id^="printable-"]') || table.classList.contains('mr-table') || table.classList.contains('gr-tbl')) return;
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    if (!thead || !tbody) return;
    const headerRows = thead.querySelectorAll('tr');
    if (headerRows.length !== 1) return;

    const ths = Array.from(headerRows[0].children);
    ths.forEach((th, colIdx) => {
      if (th.hasAttribute('colspan') || th.hasAttribute('rowspan')) return;
      const titleText = (th.innerText || '').replace(/[⇅▲▼]/g, '').trim();
      if (!titleText || skipHeaders.some(s => titleText === s)) return;

      if (!th.classList.contains('rmf-sortable')) {
        th.classList.add('rmf-sortable');
        const btn = document.createElement('span');
        btn.className = 'rmf-sort-btn';
        btn.innerText = '⇅';
        btn.title = 'فرز تصاعدي / تنازلي';
        th.appendChild(btn);

        th.addEventListener('click', () => {
          const curDir = th.getAttribute('data-sort-dir') || 'none';
          const nextDir = curDir === 'asc' ? 'desc' : 'asc';

          ths.forEach(other => {
            other.removeAttribute('data-sort-dir');
            const ob = other.querySelector('.rmf-sort-btn');
            if (ob) ob.innerText = '⇅';
          });

          th.setAttribute('data-sort-dir', nextDir);
          btn.innerText = nextDir === 'asc' ? '▲' : '▼';

          const rows = Array.from(tbody.querySelectorAll('tr')).filter(tr => !tr.querySelector('td[colspan]'));
          if (rows.length < 2) return;

          rows.sort((rowA, rowB) => {
            const cellA = rowA.children[colIdx];
            const cellB = rowB.children[colIdx];
            const a = parseCellSortValue(cellA ? cellA.innerText : '');
            const b = parseCellSortValue(cellB ? cellB.innerText : '');

            let cmp = 0;
            if (a.type === 'empty' && b.type !== 'empty') cmp = 1;
            else if (b.type === 'empty' && a.type !== 'empty') cmp = -1;
            else if (a.type === 'num' && b.type === 'num') cmp = a.val - b.val;
            else cmp = String(a.val).localeCompare(String(b.val), 'ar', { numeric: true, sensitivity: 'base' });

            return nextDir === 'asc' ? cmp : -cmp;
          });

          rows.forEach(r => tbody.appendChild(r));
        });
      }
    });
  }

  document.querySelectorAll('table').forEach(attachSortToTable);
  if (!window._rmfTableSortObserver) {
    window._rmfTableSortObserver = new MutationObserver(() => {
      document.querySelectorAll('table').forEach(attachSortToTable);
    });
    window._rmfTableSortObserver.observe(document.body, { childList: true, subtree: true });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.initRmfUniversalTableSort());
} else {
  window.initRmfUniversalTableSort();
}



function getModuleSessionToken() {
  if (typeof window.getRmfSessionToken === 'function') return window.getRmfSessionToken();
  try { return (sessionStorage.getItem('rmf_session_token') || localStorage.getItem('rmf_session_token_persist')) || ''; } catch (e) { return ''; }
}
function appendModuleToken(url) {
  const t = getModuleSessionToken();
  return t ? (url + (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(t)) : url;
}
function escModHtml(v) {
  if (typeof window.escapeHtml === 'function') return window.escapeHtml(v);
  return String(v === null || v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * General Department of Safety and Compliance - Marsa Alam Airport
 * Occupational Safety & Health Module (osh.js)
 */

window.API_URL = window.API_URL || "https://script.google.com/macros/s/AKfycbxDScIUg6bc3SotrSqzXbVnYgsGMtGEo8_R_0x_sITYRsRjlqbvUiZI1y2fZxR8ifY/exec";

const OSH_RESPONSIBLE_DEPTS = [
  "الهندسة المدنية",
  "الهندسة الميكانيكية",
  "الهندسة الكهربائية",
  "إدارة الاتصالات",
  "شركات خارجية",
  "الشئون الإدارية",
  "أخرى"
];

const OSH_HAZARD_CATEGORIES = [
  "مخاطر كهربائية",
  "مخاطر حريق وإطفاء",
  "مخاطر ميكانيكية ومعدات",
  "بيئة العمل ومهمات الوقاية (PPE)",
  "سلامة مرورية وساحات انتظار",
  "تخزين ومواد خطرة",
  "أخرى"
];

const OSH_CHECKLIST_GROUPS = [
  {
    title: "1. المخاطر الكهربائية",
    cat: "مخاطر كهربائية",
    defaultDept: "الهندسة الكهربائية",
    items: [
      "صدأ أو تلف باللوحات الكهربائية الفرعية وعدم وجود دهان عازل",
      "مقابس أو مفاتيح كهربائية بدون غطاء خارجي / أسلاك مكشوفة",
      "وصلات كهربائية عشوائية ومشتركات غير مطابقة للمواصفات",
      "عدم إحكام غلق غرف ولوحات الكهرباء أو غياب العلامات التحذيرية",
      "محطات الكهرباء الفرعية وأنظمة الإطفاء التلقائي (CO2 / Fire Search)"
    ]
  },
  {
    title: "2. الوقاية من الحريق ومهمات الإطفاء",
    cat: "مخاطر حريق وإطفاء",
    defaultDept: "شركات خارجية",
    items: [
      "إعاقة الوصول لصناديق الحريق وطفايات الإطفاء بتخزين بضائع أو ديكور",
      "طفايات حريق غير صالحة أو منتهية الصلاحية أو غير مثبتة",
      "إغلاق أو إعاقة مخارج الطوارئ ومسارات الهروب",
      "عطل في لوحة إنذار الحريق أو كواشف الدخان أو إضاءة الطوارئ"
    ]
  },
  {
    title: "3. بيئة العمل ومهمات الوقاية (PPE)",
    cat: "بيئة العمل ومهمات الوقاية (PPE)",
    defaultDept: "الشئون الإدارية",
    items: [
      "عدم التزام العاملين بارتداء مهمات الوقاية الشخصية المناسبة",
      "تلف بالأرضيات أو السلالم أو الممرات يسبب مخاطر انزلاق وتعثر",
      "سوء التهوية أو الإضاءة في أماكن العمل والورش",
      "تخزين غير آمن للمواد الكيميائية أو أسطوانات الغاز"
    ]
  },
  {
    title: "4. السلامة المرورية وساحات الانتظار",
    cat: "سلامة مرورية وساحات انتظار",
    defaultDept: "الهندسة المدنية",
    items: [
      "نقص الوسائل الإطفائية المناسبة بساحة انتظار الأتوبيسات والسيارات",
      "عدم الالتزام بمسارات السير والسرعات المحددة بالساحات الخارجية",
      "غياب اللوحات الإرشادية والتحذيرية بمناطق حركة المركبات والمشاة"
    ]
  }
];

const OSH_MONTHLY_KPIS = [
  { key: "totalFindings", label: "حالات عدم المطابقة", higherBetter: false },
  { key: "rectifiedFindings", label: "حالات عدم المطابقة التي تم تلافيها", higherBetter: true },
  { key: "pendingFindings", label: "حالات عدم المطابقة المعلقة", higherBetter: false },
  { key: "incidents", label: "الوقائع", higherBetter: false },
  { key: "workInjuries", label: "إصابات العمل", higherBetter: false },
  { key: "meetings", label: "الاجتماعات", higherBetter: true }
];

var globalOshDaily = [];
var globalOshMonthly = {};
let currentOshDailyIndex = -1;
let isOshEditMode = false;
let currentOshEditId = null;
let oshMonthlyChart = null;
let oshDailyChart = null;

document.addEventListener('DOMContentLoaded', () => {
  // Check auth session
  try {
    const uStr = (sessionStorage.getItem('rmf_user') || localStorage.getItem('rmf_user_persist'));
    if (uStr) {
      const u = JSON.parse(uStr);
      const r = (u.Role || '').toLowerCase();
      if (!r.includes('admin') && document.getElementById('oshBackMainBtn')) {
        document.getElementById('oshBackMainBtn').style.display = 'none';
      }
    }
  } catch (e) {}

  try {
    const dCache = localStorage.getItem('rmf_osh_daily');
    if (dCache) globalOshDaily = JSON.parse(dCache) || [];
    const mCache = localStorage.getItem('rmf_osh_monthly');
    if (mCache) globalOshMonthly = JSON.parse(mCache) || {};
  } catch (e) {}

  const today = new Date().toISOString().split('T')[0];
  const curMonth = today.slice(0, 7);
  if (document.getElementById('oshDailyDate')) document.getElementById('oshDailyDate').value = today;
  if (document.getElementById('oshDailyTime')) document.getElementById('oshDailyTime').value = new Date().toTimeString().slice(0, 5);
  if (document.getElementById('oshPrintDate')) document.getElementById('oshPrintDate').value = today;
  if (document.getElementById('oshMonthlyMonth')) document.getElementById('oshMonthlyMonth').value = curMonth;
  if (document.getElementById('oshExtractMonth')) document.getElementById('oshExtractMonth').value = curMonth;

  buildOshChecklist();
  renderSavedOshDaily();
  updateOshNavCounter();
  loadOshMonthlyForm();
  syncOshFromServer();
});

function getOshActorName() {
  try {
    const u = JSON.parse((sessionStorage.getItem('rmf_user') || localStorage.getItem('rmf_user_persist')) || 'null');
    if (u && u.Username) return u.Username;
  } catch (e) {}
  return document.getElementById('oshDailyInspector')?.value?.trim() || 'OSH Officer';
}

function initOshSection() {
  try {
    const uObj = (typeof currentLoggedInUser !== 'undefined' && currentLoggedInUser) ? currentLoggedInUser : JSON.parse((sessionStorage.getItem('rmf_user') || localStorage.getItem('rmf_user_persist')) || 'null');
    const r = (uObj && uObj.Role ? uObj.Role : '').toLowerCase();
    const backBtn = document.getElementById('oshBackMainBtn');
    if (backBtn) backBtn.style.display = r.includes('admin') ? 'inline-flex' : 'none';
  } catch (e) {}
  try {
    const dCache = localStorage.getItem('rmf_osh_daily');
    if (dCache) globalOshDaily = JSON.parse(dCache) || [];
    const mCache = localStorage.getItem('rmf_osh_monthly');
    if (mCache) globalOshMonthly = JSON.parse(mCache) || {};
  } catch (e) {}
  buildOshChecklist();
  renderSavedOshDaily();
  updateOshNavCounter();
  loadOshMonthlyForm();
  syncOshFromServer();
}

function oshLogout() {
  if (typeof logout === 'function') { logout(); return; }
  try { sessionStorage.removeItem('rmf_user'); sessionStorage.removeItem('rmf_session_token'); localStorage.removeItem('rmf_user_persist'); localStorage.removeItem('rmf_session_token_persist'); } catch (e) {}
  window.location.href = 'index.html';
}

function applyOshServerData(d) {
  if (!d || d.status !== 'success') return false;
  let updated = false;
  if (Array.isArray(d.oshDaily)) {
    globalOshDaily = d.oshDaily.sort((a, b) => String((a.date || '') + ' ' + (a.time || '')).localeCompare(String((b.date || '') + ' ' + (b.time || ''))));
    window.globalOshDaily = globalOshDaily;
    try { localStorage.setItem('rmf_osh_daily', JSON.stringify(globalOshDaily)); } catch (e) {}
    renderSavedOshDaily();
    updated = true;
  }
  if (d.oshMonthly && typeof d.oshMonthly === 'object') {
    globalOshMonthly = Object.assign({}, globalOshMonthly, d.oshMonthly);
    window.globalOshMonthly = globalOshMonthly;
    try { localStorage.setItem('rmf_osh_monthly', JSON.stringify(globalOshMonthly)); } catch (e) {}
    loadOshMonthlyForm();
    updated = true;
  }
  return updated;
}

async function postOshPayloadToServer(payload) {
  try {
    if (payload && typeof payload === 'object') payload.sessionToken = getModuleSessionToken();
    await fetch(window.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

function syncOshFromServer() {
  // 1. POST fetch (fast dedicated endpoint)
  fetch(window.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'getOshEnvData', sessionToken: getModuleSessionToken() })
  })
    .then(r => r.json())
    .then(d => applyOshServerData(d))
    .catch(() => {});

  // 2. GET fetch
  if (!getModuleSessionToken()) return;
  fetch(appendModuleToken(window.API_URL + '?action=getOshEnvData&_t=' + Date.now()), { method: 'GET' })
    .then(r => r.json())
    .then(d => applyOshServerData(d))
    .catch(() => {});

  // 3. JSONP fast endpoint
  const cb1 = 'jsonpOshFast_' + Math.round(1000000 * Math.random());
  window[cb1] = function (d) {
    try { applyOshServerData(d); } finally { delete window[cb1]; }
  };
  const s1 = document.createElement('script');
  s1.src = appendModuleToken(window.API_URL + '?action=getOshEnvData&_t=' + Date.now() + '&callback=' + cb1);
  s1.onerror = () => { delete window[cb1]; };
  document.body.appendChild(s1);

  // 4. JSONP full getAppData fallback
  const cb2 = 'jsonpOshFull_' + Math.round(1000000 * Math.random());
  window[cb2] = function (d) {
    try { applyOshServerData(d); } finally { delete window[cb2]; }
  };
  const s2 = document.createElement('script');
  s2.src = appendModuleToken(window.API_URL + '?action=getAppData&_t=' + Date.now() + '&callback=' + cb2);
  s2.onerror = () => { delete window[cb2]; };
  document.body.appendChild(s2);
}

function switchOshMainTab(tab) {
  const bD = document.getElementById('osh-main-tab-daily');
  const bM = document.getElementById('osh-main-tab-monthly');
  const vD = document.getElementById('osh-view-daily');
  const vM = document.getElementById('osh-view-monthly');
  if (tab === 'daily') {
    vD.style.display = 'block'; vM.style.display = 'none';
    bD.style.background = '#fd7e14'; bM.style.background = '#6c757d';
  } else {
    vD.style.display = 'none'; vM.style.display = 'block';
    bM.style.background = '#003366'; bD.style.background = '#6c757d';
    loadOshMonthlyForm();
  }
}

function switchOshDailySubTab(tab) {
  document.querySelectorAll('#osh-view-daily .tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('#osh-view-daily .tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('btn-osh-daily-' + tab)?.classList.add('active');
  document.getElementById('tab-osh-daily-' + tab)?.classList.add('active');
  if (tab === 'report') renderSavedOshDaily();
}

function switchOshMonthlySubTab(tab) {
  document.querySelectorAll('#osh-view-monthly .tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('#osh-view-monthly .tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('btn-osh-monthly-' + tab)?.classList.add('active');
  document.getElementById('tab-osh-monthly-' + tab)?.classList.add('active');
}

function buildOshChecklist() {
  const grid = document.getElementById('osh-checklist-grid');
  if (!grid) return;
  let html = '';
  let idx = 0;
  OSH_CHECKLIST_GROUPS.forEach(grp => {
    html += `<div class="osh-col"><div class="osh-col-hdr">${grp.title}</div>`;
    grp.items.forEach(itm => {
      html += `
        <div class="osh-chk-row">
          <input type="checkbox" id="osh_chk_${idx}" onchange="onOshChecklistToggle(this, '${itm.replace(/'/g, "\\'")}', '${grp.cat}', '${grp.defaultDept}')">
          <label for="osh_chk_${idx}">${itm}</label>
        </div>
      `;
      idx++;
    });
    html += `</div>`;
  });
  grid.innerHTML = html;
}

function onOshChecklistToggle(chk, itemText, category, defaultDept) {
  if (chk.checked) {
    addOshFindingRow({
      desc: itemText,
      location: "",
      category: category,
      dept: defaultDept,
      action: "",
      status: "مفتوح",
      rectDate: ""
    });
  }
}

function addOshFindingRow(data) {
  const tb = document.getElementById('osh-findings-entry-tbody');
  if (!tb) return;
  const f = data || { desc: "", location: "", category: "مخاطر كهربائية", dept: "الهندسة المدنية", action: "", status: "مفتوح", rectDate: "" };
  const isCl = f.status === 'مغلق';
  const catOpts = OSH_HAZARD_CATEGORIES.map(c => `<option value="${c}" ${c === f.category ? 'selected' : ''}>${c}</option>`).join('');
  const deptOpts = OSH_RESPONSIBLE_DEPTS.map(d => `<option value="${d}" ${d === f.dept ? 'selected' : ''}>${d}</option>`).join('');

  const tr = document.createElement('tr');
  tr.className = 'osh-finding-row';
  tr.innerHTML = `
    <td><input type="text" class="osh-f-desc" value="${(f.desc || '').replace(/"/g, '&quot;')}" placeholder="وصف الخطر بالتفصيل..." style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;"></td>
    <td><input type="text" class="osh-f-loc" value="${(f.location || '').replace(/"/g, '&quot;')}" placeholder="المكان / الصالة..." style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;"></td>
    <td><select class="osh-f-cat" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;">${catOpts}</select></td>
    <td><select class="osh-f-dept" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;">${deptOpts}</select></td>
    <td><input type="text" class="osh-f-act" value="${(f.action || '').replace(/"/g, '&quot;')}" placeholder="الإجراء التصحيحي..." style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;"></td>
    <td>
      <input type="hidden" class="osh-f-status" value="${isCl ? 'مغلق' : 'مفتوح'}">
      <input type="hidden" class="osh-f-rdate" value="${f.rectDate || ''}">
      <button type="button" onclick="toggleOshFindingStatusBtn(this)" style="background:${isCl ? '#28a745' : '#dc3545'};color:#fff;border:none;padding:5px 8px;border-radius:4px;cursor:pointer;font-weight:bold;font-size:11px;white-space:nowrap;">
        ${isCl ? 'مغلق ✔' : 'مفتوح'}
      </button>
    </td>
    <td><button type="button" onclick="this.closest('tr').remove()" style="background:#888;color:#fff;border:none;padding:5px 8px;border-radius:4px;cursor:pointer;"><i class="fa-solid fa-trash"></i></button></td>
  `;
  tb.appendChild(tr);
}

function toggleOshFindingStatusBtn(btn) {
  const tr = btn.closest('tr');
  const stInp = tr.querySelector('.osh-f-status');
  const rdInp = tr.querySelector('.osh-f-rdate');
  const today = new Date().toISOString().split('T')[0];
  if (stInp.value !== 'مغلق') {
    stInp.value = 'مغلق'; rdInp.value = today;
    btn.style.background = '#28a745'; btn.innerHTML = 'مغلق ✔';
  } else {
    stInp.value = 'مفتوح'; rdInp.value = '';
    btn.style.background = '#dc3545'; btn.innerHTML = 'مفتوح';
  }
}

function submitOshDailyInspection(e) {
  if (e) e.preventDefault();
  const dt = document.getElementById('oshDailyDate')?.value || new Date().toISOString().split('T')[0];
  const tm = document.getElementById('oshDailyTime')?.value || '09:00';
  const sh = document.getElementById('oshDailyShift')?.value || 'صباحي';
  const scope = document.getElementById('oshDailyScope')?.value || 'مرور يومي عام على مرافق المطار';
  const insp = document.getElementById('oshDailyInspector')?.value?.trim() || 'مسئول السلامة والصحة المهنية';

  let findings = [];
  document.querySelectorAll('#osh-findings-entry-tbody .osh-finding-row').forEach(tr => {
    const desc = tr.querySelector('.osh-f-desc')?.value?.trim() || '';
    if (desc) {
      findings.push({
        desc: desc,
        location: tr.querySelector('.osh-f-loc')?.value?.trim() || '-',
        category: tr.querySelector('.osh-f-cat')?.value || 'أخرى',
        dept: tr.querySelector('.osh-f-dept')?.value || 'أخرى',
        action: tr.querySelector('.osh-f-act')?.value?.trim() || 'جاري المتابعة',
        status: tr.querySelector('.osh-f-status')?.value || 'مفتوح',
        rectDate: tr.querySelector('.osh-f-rdate')?.value || ''
      });
    }
  });

  const repObj = {
    id: isOshEditMode ? (currentOshEditId || Date.now()) : Date.now(),
    date: dt, time: tm, shift: sh, scope: scope, inspector: insp, findings: findings
  };

  if (isOshEditMode && currentOshDailyIndex >= 0 && currentOshDailyIndex < globalOshDaily.length) {
    globalOshDaily[currentOshDailyIndex] = repObj;
  } else {
    globalOshDaily.push(repObj);
    globalOshDaily.sort((a, b) => String((a.date || '') + ' ' + (a.time || '')).localeCompare(String((b.date || '') + ' ' + (b.time || ''))));
    currentOshDailyIndex = globalOshDaily.length - 1;
  }

  try { localStorage.setItem('rmf_osh_daily', JSON.stringify(globalOshDaily)); } catch (err) {}
  renderSavedOshDaily();
  updateOshNavCounter();

  const btn = document.getElementById('submitOshDailyBtn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...'; }

  const actName = isOshEditMode ? 'updateOSHDaily' : 'submitOSHDaily';
  postOshPayloadToServer({ action: actName, performedBy: getOshActorName(), reportData: repObj }).finally(() => {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> حفظ جولة السلامة والصحة المهنية'; btn.style.backgroundColor = '#fd7e14'; btn.style.color = '#fff'; }
    isOshEditMode = false; currentOshEditId = null;
    alert('✅ تم حفظ جولة السلامة والصحة المهنية في جوجل شيت بنجاح!');
    if (document.getElementById('oshPrintDate')) document.getElementById('oshPrintDate').value = repObj.date;
    switchOshDailySubTab('report');
    generateOshDailyPrintView(repObj);
    setTimeout(() => syncOshFromServer(), 1500);
  });
}

function renderSavedOshDaily() {
  const tb = document.getElementById('saved-osh-daily-tbody');
  if (!tb) return;
  tb.innerHTML = '';
  updateOshNavCounter();
  if (!globalOshDaily || globalOshDaily.length === 0) {
    tb.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:15px;color:#777;font-weight:bold;">لا توجد جولات مسجلة للسلامة والصحة المهنية بعد.</td></tr>';
    return;
  }
  globalOshDaily.forEach((rep, idx) => {
    const fList = rep.findings || [];
    const closedCnt = fList.filter(f => f.status === 'مغلق').length;
    const openCnt = fList.length - closedCnt;
    let badge = fList.length === 0
      ? '<span style="background:#28a745;color:#fff;padding:3px 10px;border-radius:12px;font-weight:bold;font-size:11px;">سليم 100%</span>'
      : `<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;">${openCnt > 0 ? `<span style="background:#dc3545;color:#fff;padding:3px 8px;border-radius:12px;font-weight:bold;font-size:11px;">${openCnt} مفتوح</span>` : ''}${closedCnt > 0 ? `<span style="background:#28a745;color:#fff;padding:3px 8px;border-radius:12px;font-weight:bold;font-size:11px;">${closedCnt} مغلق</span>` : ''}</div>`;

    tb.innerHTML += `
      <tr>
        <td dir="ltr" style="font-weight:bold;">${rep.date}</td>
        <td dir="ltr">${rep.time || '-'}</td>
        <td>${rep.shift || '-'}</td>
        <td>${rep.scope || '-'}</td>
        <td>${rep.inspector || '-'}</td>
        <td>${badge}</td>
        <td style="white-space:nowrap;">
          <button type="button" onclick="previewOshDailyReport(${idx})" style="background:#003366;color:#fff;border:none;padding:5px 9px;border-radius:4px;cursor:pointer;margin-left:3px;font-weight:bold;" title="الذهاب للنموذج الرسمي وعرضه"><i class="fa-solid fa-eye"></i> النموذج</button>
          <button type="button" onclick="loadOshDailyToForm(${idx})" style="background:#ffc107;color:#000;border:none;padding:5px 8px;border-radius:4px;cursor:pointer;font-weight:bold;margin-left:3px;"><i class="fa-solid fa-pen"></i> تعديل</button>
          <button type="button" onclick="copyOshDailyToToday(${idx})" style="background:#17a2b8;color:#fff;border:none;padding:5px 8px;border-radius:4px;cursor:pointer;margin-left:3px;"><i class="fa-solid fa-copy"></i> نسخ لليوم</button>
          <button type="button" onclick="deleteOshDailyRecord(${idx})" style="background:#dc3545;color:#fff;border:none;padding:5px 8px;border-radius:4px;cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  });
}

function updateOshNavCounter() {
  const el = document.getElementById('nav-osh-daily-counter');
  if (el) el.innerText = globalOshDaily.length > 0 ? `${currentOshDailyIndex + 1} / ${globalOshDaily.length}` : '0 / 0';
}

function navOshDaily(dir) {
  if (!globalOshDaily.length) return alert("لا توجد جولات مسجلة.");
  if (dir === 'first') currentOshDailyIndex = 0;
  else if (dir === 'last') currentOshDailyIndex = globalOshDaily.length - 1;
  else if (dir === 'next' && currentOshDailyIndex < globalOshDaily.length - 1) currentOshDailyIndex++;
  else if (dir === 'prev' && currentOshDailyIndex > 0) currentOshDailyIndex--;
  if (currentOshDailyIndex >= 0) loadOshDailyToForm(currentOshDailyIndex);
}

function loadOshDailyToForm(idx) {
  const rep = globalOshDaily[idx];
  if (!rep) return;
  currentOshDailyIndex = idx;
  switchOshDailySubTab('entry');
  document.getElementById('oshDailyDate').value = rep.date || '';
  document.getElementById('oshDailyTime').value = rep.time || '';
  document.getElementById('oshDailyShift').value = rep.shift || 'صباحي';
  document.getElementById('oshDailyScope').value = rep.scope || 'مرور يومي عام على مرافق المطار';
  document.getElementById('oshDailyInspector').value = rep.inspector || '';

  const tb = document.getElementById('osh-findings-entry-tbody');
  tb.innerHTML = '';
  (rep.findings || []).forEach(f => addOshFindingRow(f));
  isOshEditMode = true; currentOshEditId = rep.id;
  updateOshNavCounter();
  const btn = document.getElementById('submitOshDailyBtn');
  if (btn) { btn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> حفظ التعديلات وتحديث الجولة'; btn.style.backgroundColor = '#ffc107'; btn.style.color = '#000'; }
}

function clearOshDailyForm() {
  currentOshDailyIndex = -1; isOshEditMode = false; currentOshEditId = null;
  document.getElementById('oshDailyForm').reset();
  document.getElementById('oshDailyDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('oshDailyTime').value = new Date().toTimeString().slice(0, 5);
  document.getElementById('osh-findings-entry-tbody').innerHTML = '';
  updateOshNavCounter();
  const btn = document.getElementById('submitOshDailyBtn');
  if (btn) { btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> حفظ جولة السلامة والصحة المهنية'; btn.style.backgroundColor = '#fd7e14'; btn.style.color = '#fff'; }
}

function copyOshDailyToToday(idx) {
  const rep = globalOshDaily[idx];
  if (!rep) return;
  if (!confirm(`هل تريد نسخ المخالفات المفتوحة من جولة (${rep.date}) إلى اليوم؟`)) return;
  clearOshDailyForm();
  switchOshDailySubTab('entry');
  document.getElementById('oshDailyScope').value = rep.scope || '';
  document.getElementById('oshDailyInspector').value = rep.inspector || '';
  let cnt = 0;
  (rep.findings || []).forEach(f => {
    if (f.status !== 'مغلق') { addOshFindingRow(f); cnt++; }
  });
  alert(`✅ تم نسخ (${cnt}) مخالفة مفتوحة إلى جولة اليوم.`);
}

function deleteOshDailyRecord(idx) {
  const rep = globalOshDaily[idx];
  if (!rep || !confirm(`⚠️ حذف جولة (${rep.date}) نهائياً؟`)) return;
  const delId = rep.id;
  globalOshDaily.splice(idx, 1);
  try { localStorage.setItem('rmf_osh_daily', JSON.stringify(globalOshDaily)); } catch (e) {}
  renderSavedOshDaily();
  postOshPayloadToServer({ action: 'deleteOSHDaily', performedBy: getOshActorName(), id: delId }).then(() => setTimeout(() => syncOshFromServer(), 1500));
}

function previewOshDailyReport(idx) {
  const rep = (globalOshDaily || [])[idx];
  if (!rep) return;
  switchOshDailySubTab('report');
  if (document.getElementById('oshPrintDate')) document.getElementById('oshPrintDate').value = rep.date || '';
  generateOshDailyPrintView(rep);
  const box = document.getElementById('printable-osh-daily-report');
  if (box) {
    if (!box.querySelector('.no-print-toolbar')) {
      box.insertAdjacentHTML('afterbegin', `
        <div class="no-print-toolbar" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:#fff8f0;border:1.5px solid #fd7e14;padding:8px 12px;border-radius:6px;margin-bottom:12px;">
          <span style="font-weight:900;color:#fd7e14;font-size:12px;"><i class="fa-solid fa-file-circle-check"></i> معاينة بيان المرور اليومي — اختر صيغة الاستخراج:</span>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="exportOshDailyPNG()" style="background:#28a745;color:#fff;border:none;padding:6px 14px;border-radius:5px;font-weight:bold;cursor:pointer;font-family:Cairo,sans-serif;"><i class="fa-solid fa-file-image"></i> تصدير صورة (PNG)</button>
            <button type="button" onclick="exportOshDailyPDF()" style="background:#dc3545;color:#fff;border:none;padding:6px 14px;border-radius:5px;font-weight:bold;cursor:pointer;font-family:Cairo,sans-serif;"><i class="fa-solid fa-file-pdf"></i> تصدير ملف (PDF)</button>
          </div>
        </div>
      `);
    }
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function generateOshDailyPrintView(specificRep) {
  let rep = specificRep;
  if (!rep) {
    const dt = document.getElementById('oshPrintDate')?.value;
    if (!dt) return alert("اختر التاريخ أولاً!");
    rep = globalOshDaily.find(r => r.date === dt);
    if (!rep) return alert("لا توجد جولة مسجلة لهذا التاريخ!");
  }
  const box = document.getElementById('printable-osh-daily-report');
  if (!box) return;

  const deptStats = {};
  OSH_RESPONSIBLE_DEPTS.slice(0, 6).forEach(d => deptStats[d] = { open: 0, closed: 0 });
  (rep.findings || []).forEach(f => {
    let d = deptStats[f.dept] ? f.dept : 'أخرى';
    if (!deptStats[d]) deptStats[d] = { open: 0, closed: 0 };
    if (f.status === 'مغلق') deptStats[d].closed++; else deptStats[d].open++;
  });

  const fRows = (rep.findings || []).length === 0
    ? '<tr><td colspan="6" style="padding:12px;color:#28a745;font-weight:bold;">سليم 100% ولا توجد ملاحظات عدم مطابقة</td></tr>'
    : rep.findings.map((f, i) => `
      <tr>
        <td>${i + 1}</td>
        <td style="text-align:right;font-weight:bold;">${f.desc}</td>
        <td>${f.location}</td>
        <td>${f.category}</td>
        <td><b>${f.dept}</b></td>
        <td style="color:${f.status === 'مغلق' ? '#28a745' : '#dc3545'};font-weight:bold;">${f.status} ${f.action ? '<br><span style="color:#444;font-weight:normal;font-size:9px;">(' + f.action + ')</span>' : ''}</td>
      </tr>
    `).join('');

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:14px;">
      <div style="text-align:right;font-weight:bold;font-size:12px;">مطار مرسى علم الدولي<br>الإدارة العامة للسلامة والمطابقة<br>قسم السلامة والصحة المهنية</div>
      <div style="text-align:center;">
        <h2 style="margin:0;font-size:16px;font-weight:900;text-decoration:underline;">بيان التفتيش والمرور اليومي للسلامة والصحة المهنية</h2>
        <div style="margin-top:4px;font-weight:bold;font-size:11.5px;">التاريخ: ${rep.date} | الوردية: ${rep.shift} | النطاق: ${rep.scope}</div>
      </div>
      <div><img src="LOGO-removebg-preview (1).png" style="height:50px;"></div>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:10.5px;text-align:center;margin-bottom:16px;" border="1" cellpadding="5">
      <thead><tr style="background:#f0f4f8;"><th>م</th><th>وصف الخطر / الحالة غير المطابقة</th><th>المكان</th><th>تصنيف الخطر</th><th>الجهة المسئولة</th><th>الحالة والإجراء</th></tr></thead>
      <tbody>${fRows}</tbody>
    </table>

    <div style="height:200px;background:#fafafa;border:1px solid #ddd;padding:10px;border-radius:6px;margin-bottom:14px;">
      <canvas id="oshDailyDeptChart"></canvas>
    </div>

    <div style="display:flex;justify-content:flex-end;padding-left:20px;font-weight:bold;font-size:12px;">
      <div>القائم بالتفتيش (قسم السلامة والصحة المهنية): <span style="color:#003366;">${rep.inspector}</span></div>
    </div>
  `;
  box.style.display = 'block';

  if (oshDailyChart) oshDailyChart.destroy();
  const ctx = document.getElementById('oshDailyDeptChart')?.getContext('2d');
  if (ctx) {
    const labels = Object.keys(deptStats);
    oshDailyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'معلق', data: labels.map(l => deptStats[l].open), backgroundColor: '#dc3545' },
          { label: 'تم', data: labels.map(l => deptStats[l].closed), backgroundColor: '#28a745' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { title: { display: true, text: 'حالات عدم المطابقة (معلق / تم) طبقاً للإدارة / الجهة' } } }
    });
  }
  box.scrollIntoView({ behavior: 'smooth' });
}

async function exportOshDailyPNG() {
  const el = document.getElementById('printable-osh-daily-report');
  if (!el || el.style.display === 'none') return alert("اضغط على عرض البيان الرسمي أولاً!");
  const dt = document.getElementById('oshPrintDate')?.value || 'Report';
  const cvs = await window.rmfWithDesktopWidth(el, () => html2canvas(el, { scale: 1.8, useCORS: true, backgroundColor: '#ffffff' }), '840px');
  await window.rmfExportCanvas(cvs, `OSH_Daily_${dt}.png`, `بيان السلامة والصحة المهنية (${dt})`);
}

async function exportOshDailyPDF() {
  const el = document.getElementById('printable-osh-daily-report');
  if (!el || el.style.display === 'none') return alert("اضغط على عرض البيان الرسمي أولاً!");
  const dt = document.getElementById('oshPrintDate')?.value || 'Report';
  await window.rmfExportElementToPdf(el, `OSH_Daily_${dt}.pdf`, { margin: 0.25, filename: `OSH_Daily_${dt}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4' } }, `بيان السلامة والصحة المهنية (${dt})`);
}

// =============================================================================
// التقرير الشهري للسلامة والصحة المهنية (OSH Monthly Report)
// =============================================================================
function getPrevMonth(ms) {
  let p = ms.split('-'), d = new Date(parseInt(p[0]), parseInt(p[1]) - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function loadOshMonthlyForm() {
  const mStr = document.getElementById('oshMonthlyMonth')?.value || new Date().toISOString().slice(0, 7);
  const pmStr = getPrevMonth(mStr);
  const cur = globalOshMonthly[mStr] || {};
  const prev = globalOshMonthly[pmStr] || {};

  if (cur.preparedBy && document.getElementById('oshMonthlyPreparedBy')) {
    document.getElementById('oshMonthlyPreparedBy').value = cur.preparedBy;
  }

  const cKpi = cur.kpis || { totalFindings: 3, rectifiedFindings: 2, pendingFindings: 1, incidents: 1, workInjuries: 0, meetings: 1 };
  const pKpi = cur.prevKpis || prev.kpis || { totalFindings: 2, rectifiedFindings: 1, pendingFindings: 1, incidents: 1, workInjuries: 0, meetings: 1 };

  const container = document.getElementById('osh-monthly-form-container');
  if (!container) return;

  let kpiRows = OSH_MONTHLY_KPIS.map(k => `
    <tr>
      <td style="text-align:right;font-weight:bold;">${k.label}</td>
      <td><input type="number" id="osh_mk_p_${k.key}" value="${pKpi[k.key] || 0}" oninput="recalcOshMonthlyDiff()" style="width:70px;text-align:center;padding:4px;border:1px solid #ccc;border-radius:4px;"></td>
      <td><input type="number" id="osh_mk_c_${k.key}" value="${cKpi[k.key] || 0}" oninput="recalcOshMonthlyDiff()" style="width:70px;text-align:center;padding:4px;border:1px solid #ccc;border-radius:4px;"></td>
      <td id="osh_mk_d_${k.key}" style="font-weight:bold;">00</td>
    </tr>
  `).join('');

  const pendList = cur.pendingList || [];
  const rectList = cur.rectifiedList || [];

  container.innerHTML = `
    <div style="border:1.5px solid #003366;border-radius:8px;overflow:hidden;margin-bottom:18px;background:#fff;">
      <div style="background:#003366;color:#fff;padding:10px 14px;font-weight:bold;">جدول مؤشرات السلامة والصحة المهنية (${pmStr} / ${mStr})</div>
      <div style="width:100%;overflow-x:auto;"><table class="report-table" style="width:100%;min-width:520px;margin:0;"><thead><tr><th>البيان</th><th>الشهر السابق</th><th>الشهر الحالي</th><th>الفرق</th></tr></thead><tbody>${kpiRows}</tbody></table></div>
    </div>

    <div style="border:1.5px solid #dc3545;border-radius:8px;overflow:hidden;margin-bottom:18px;background:#fff;">
      <div style="background:#dc3545;color:#fff;padding:10px 14px;font-weight:bold;display:flex;justify-content:space-between;"><span>حالات عدم المطابقة (المخاطر) المعلقة</span><button type="button" onclick="addOshMonthlyItemRow('osh-m-pend-box')" style="background:#fff;color:#dc3545;border:none;padding:3px 10px;border-radius:4px;font-weight:bold;cursor:pointer;">+ إضافة</button></div>
      <div id="osh-m-pend-box" style="padding:12px;">${pendList.map(x => buildOshMonthlyItemHtml(x)).join('')}</div>
    </div>

    <div style="border:1.5px solid #28a745;border-radius:8px;overflow:hidden;margin-bottom:18px;background:#fff;">
      <div style="background:#28a745;color:#fff;padding:10px 14px;font-weight:bold;display:flex;justify-content:space-between;"><span>حالات عدم المطابقة (المخاطر) التي تم تلافيها</span><button type="button" onclick="addOshMonthlyItemRow('osh-m-rect-box')" style="background:#fff;color:#28a745;border:none;padding:3px 10px;border-radius:4px;font-weight:bold;cursor:pointer;">+ إضافة</button></div>
      <div id="osh-m-rect-box" style="padding:12px;">${rectList.map(x => buildOshMonthlyItemHtml(x)).join('')}</div>
    </div>

    <div style="border:1.5px solid #003366;border-radius:8px;padding:15px;background:#fff;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
      <div class="form-group"><label>الحوادث:</label><input type="text" id="oshMIncidentsMain" value="${cur.accidentsText || 'لا يوجد'}"></div>
      <div class="form-group"><label>إصابات العمل:</label><input type="text" id="oshMWorkInjuriesText" value="${cur.injuriesText || 'لا يوجد'}"></div>
      <div class="form-group" style="grid-column:1 / -1;"><label>تفاصيل الوقائع المسجلة خلال الشهر:</label><textarea id="oshMOccurrencesText" class="inc-textarea" style="height:65px;">${cur.occurrencesText || ''}</textarea></div>
      <div class="form-group" style="grid-column:1 / -1;"><label>الاجتماعات (لجنة السلامة والصحة المهنية):</label><input type="text" id="oshMMeetingsText" value="${cur.meetingsText || ''}" placeholder="مثال: لجنة السلامة والصحة المهنية بتاريخ ..."></div>
      <div class="form-group" style="grid-column:1 / -1;"><label>نتائج الفحص والمرور الدوري (طفايات الحريق / محطات الكهرباء):</label><textarea id="oshMPeriodicText" class="inc-textarea" style="height:65px;">${cur.periodicText || 'أ- الفحص الشهري الخاص بطفايات الحريق بالمطار.'}</textarea></div>
    </div>
  `;
  recalcOshMonthlyDiff();
}

function buildOshMonthlyItemHtml(obj) {
  const item = typeof obj === 'string' ? { text: obj, dept: 'الهندسة المدنية' } : (obj || { text: '', dept: 'الهندسة المدنية' });
  const opts = OSH_RESPONSIBLE_DEPTS.map(d => `<option value="${d}" ${d === item.dept ? 'selected' : ''}>${d}</option>`).join('');
  return `<div class="osh-m-item-row" style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;"><input type="text" class="osh-m-txt" value="${(item.text || '').replace(/"/g, '&quot;')}" placeholder="وصف الحالة والموقع..." style="flex:2;min-width:220px;padding:6px;border:1px solid #ccc;border-radius:4px;"><select class="osh-m-dpt" style="flex:1;min-width:140px;padding:6px;border:1px solid #ccc;border-radius:4px;">${opts}</select><button type="button" onclick="this.closest('.osh-m-item-row').remove()" style="background:#dc3545;color:#fff;border:none;padding:6px 10px;border-radius:4px;cursor:pointer;"><i class="fa-solid fa-trash"></i></button></div>`;
}
function addOshMonthlyItemRow(boxId) { document.getElementById(boxId)?.insertAdjacentHTML('beforeend', buildOshMonthlyItemHtml({ text: '', dept: 'الهندسة المدنية' })); }

function formatOshTrendBadge(cur, prev, higherBetter) {
  let d = Number(cur) - Number(prev);
  let absStr = String(Math.abs(Math.round(d))).padStart(2, '0');
  if (d === 0) {
    return `<span style="color:#0d6efd;font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">00 <i class="fa-solid fa-arrow-right"></i></span>`;
  }
  let isGood = higherBetter ? (d > 0) : (d < 0);
  let clr = isGood ? "#28a745" : "#dc3545";
  let ico = (d > 0) ? "fa-arrow-up" : "fa-arrow-down";
  return `<span style="color:${clr};font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">${absStr} <i class="fa-solid ${ico}"></i></span>`;
}

function recalcOshMonthlyDiff() {
  // Enforce logical total: totalFindings = rectifiedFindings + pendingFindings
  const pRect = Number(document.getElementById('osh_mk_p_rectifiedFindings')?.value || 0);
  const pPend = Number(document.getElementById('osh_mk_p_pendingFindings')?.value || 0);
  const cRect = Number(document.getElementById('osh_mk_c_rectifiedFindings')?.value || 0);
  const cPend = Number(document.getElementById('osh_mk_c_pendingFindings')?.value || 0);
  if (document.getElementById('osh_mk_p_totalFindings')) document.getElementById('osh_mk_p_totalFindings').value = pRect + pPend;
  if (document.getElementById('osh_mk_c_totalFindings')) document.getElementById('osh_mk_c_totalFindings').value = cRect + cPend;

  OSH_MONTHLY_KPIS.forEach(k => {
    const p = Number(document.getElementById(`osh_mk_p_${k.key}`)?.value || 0);
    const c = Number(document.getElementById(`osh_mk_c_${k.key}`)?.value || 0);
    const dEl = document.getElementById(`osh_mk_d_${k.key}`);
    if (dEl) {
      dEl.innerHTML = formatOshTrendBadge(c, p, k.higherBetter);
    }
  });
}

function autoPopulateOshMonthly() {
  const mStr = document.getElementById('oshMonthlyMonth')?.value;
  if (!mStr) return alert("اختر الشهر أولاً!");
  const reps = globalOshDaily.filter(r => r.date && r.date.startsWith(mStr));
  if (!reps.length) return alert(`لا توجد جولات يومية مسجلة لـ OSH خلال شهر (${mStr})!`);

  let pend = [], rect = [];
  reps.forEach(r => {
    (r.findings || []).forEach(f => {
      const txt = `${f.category}: ${f.desc} (${f.location})`;
      if (f.status === 'مغلق') rect.push({ text: txt, dept: f.dept });
      else pend.push({ text: txt, dept: f.dept });
    });
  });

  document.getElementById('osh_mk_c_totalFindings').value = pend.length + rect.length;
  document.getElementById('osh_mk_c_rectifiedFindings').value = rect.length;
  document.getElementById('osh_mk_c_pendingFindings').value = pend.length;
  document.getElementById('osh-m-pend-box').innerHTML = pend.map(x => buildOshMonthlyItemHtml(x)).join('');
  document.getElementById('osh-m-rect-box').innerHTML = rect.map(x => buildOshMonthlyItemHtml(x)).join('');
  recalcOshMonthlyDiff();
  alert(`✅ تم تجميع (${pend.length + rect.length}) حالة من (${reps.length}) جولة يومية!`);
}

function saveOshMonthlyReport() {
  const mStr = document.getElementById('oshMonthlyMonth')?.value;
  if (!mStr) return alert("اختر الشهر!");
  let kpis = {}, prevKpis = {};
  OSH_MONTHLY_KPIS.forEach(k => {
    prevKpis[k.key] = Number(document.getElementById(`osh_mk_p_${k.key}`)?.value || 0);
    kpis[k.key] = Number(document.getElementById(`osh_mk_c_${k.key}`)?.value || 0);
  });
  let pendingList = [], rectifiedList = [];
  document.querySelectorAll('#osh-m-pend-box .osh-m-item-row').forEach(r => { let t = r.querySelector('.osh-m-txt')?.value?.trim(); if (t) pendingList.push({ text: t, dept: r.querySelector('.osh-m-dpt')?.value }); });
  document.querySelectorAll('#osh-m-rect-box .osh-m-item-row').forEach(r => { let t = r.querySelector('.osh-m-txt')?.value?.trim(); if (t) rectifiedList.push({ text: t, dept: r.querySelector('.osh-m-dpt')?.value }); });

  const obj = {
    month: mStr,
    preparedBy: document.getElementById('oshMonthlyPreparedBy')?.value?.trim() || 'مسئول السلامة والصحة المهنية',
    kpis: kpis, prevKpis: prevKpis, pendingList: pendingList, rectifiedList: rectifiedList,
    accidentsText: document.getElementById('oshMIncidentsMain')?.value || 'لا يوجد',
    injuriesText: document.getElementById('oshMWorkInjuriesText')?.value || 'لا يوجد',
    occurrencesText: document.getElementById('oshMOccurrencesText')?.value || '',
    meetingsText: document.getElementById('oshMMeetingsText')?.value || '',
    periodicText: document.getElementById('oshMPeriodicText')?.value || ''
  };

  globalOshMonthly[mStr] = obj;
  try { localStorage.setItem('rmf_osh_monthly', JSON.stringify(globalOshMonthly)); } catch (e) {}

  const mBtn = document.getElementById('saveOshMonthlyBtn');
  if (mBtn) { mBtn.disabled = true; mBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ في الشيت...'; }
  postOshPayloadToServer({ action: 'saveOSHMonthly', performedBy: getOshActorName(), monthlyData: obj }).finally(() => {
    if (mBtn) { mBtn.disabled = false; mBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> حفظ وإثبات بيانات التقرير الشهري (OSH)'; }
    alert("✅ تم حفظ بيانات التقرير الشهري للسلامة والصحة المهنية في جوجل شيت بنجاح!");
    document.getElementById('oshExtractMonth').value = mStr;
    switchOshMonthlySubTab('extract');
    generateOshMonthlyPreview();
    setTimeout(() => syncOshFromServer(), 1500);
  });
}

function generateOshMonthlyPreview() {
  const mStr = document.getElementById('oshExtractMonth')?.value;
  const rep = globalOshMonthly[mStr];
  if (!rep) return alert("لا توجد بيانات محفوظة لهذا الشهر! يرجى حفظ البيانات أولاً.");

  const pmStr = getPrevMonth(mStr);
  const mAr = new Date(mStr + '-01').toLocaleString('ar-EG', { month: 'long', year: 'numeric' });
  const pmAr = new Date(pmStr + '-01').toLocaleString('ar-EG', { month: 'long', year: 'numeric' });

  const kpiRows = OSH_MONTHLY_KPIS.map(k => {
    let p = Number(rep.prevKpis?.[k.key] || 0), c = Number(rep.kpis?.[k.key] || 0);
    if (k.key === 'totalFindings') {
      p = Number(rep.prevKpis?.rectifiedFindings || 0) + Number(rep.prevKpis?.pendingFindings || 0);
      c = Number(rep.kpis?.rectifiedFindings || 0) + Number(rep.kpis?.pendingFindings || 0);
    }
    let badge = formatOshTrendBadge(c, p, k.higherBetter);
    return `<tr><td style="border:1px solid #888;padding:7px;text-align:right;font-weight:bold;">${k.label}</td><td style="border:1px solid #888;padding:7px;">${String(p).padStart(2, '0')}</td><td style="border:1px solid #888;padding:7px;font-weight:bold;">${String(c).padStart(2, '0')}</td><td style="border:1px solid #888;padding:7px;font-weight:bold;">${badge}</td></tr>`;
  }).join('');

  const deptMap = { "الهندسة المدنية": { open: 0, closed: 0 }, "الهندسة الميكانيكية": { open: 0, closed: 0 }, "الهندسة الكهربائية": { open: 0, closed: 0 }, "إدارة الاتصالات": { open: 0, closed: 0 }, "شركات خارجية": { open: 0, closed: 0 } };
  (rep.pendingList || []).forEach(x => { if (!deptMap[x.dept]) deptMap[x.dept] = { open: 0, closed: 0 }; deptMap[x.dept].open++; });
  (rep.rectifiedList || []).forEach(x => { if (!deptMap[x.dept]) deptMap[x.dept] = { open: 0, closed: 0 }; deptMap[x.dept].closed++; });

  const prevEl = document.getElementById('printable-osh-monthly-report');
  prevEl.innerHTML = `
    <div style="max-width:850px;margin:0 auto;padding:28px 24px;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;font-family:'Cairo',sans-serif;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2.5px solid #fd7e14;padding-bottom:12px;margin-bottom:18px;">
        <div style="text-align:right;"><h2 style="color:#003366;margin:0;font-size:16px;">مطار مرسى علم الدولي</h2><h3 style="color:#003366;margin:3px 0 0 0;font-size:14px;">الإدارة العامة للسلامة والمطابقة</h3><h4 style="color:#fd7e14;margin:3px 0 0 0;font-size:13px;">قسم السلامة والصحة المهنية</h4></div>
        <div><img src="LOGO-removebg-preview (1).png" style="height:60px;"></div>
      </div>
      <div style="text-align:center;background:#fff8f1;border:1.5px solid #fd7e14;padding:10px;border-radius:8px;margin-bottom:16px;"><h2 style="margin:0;color:#003366;font-size:17px;">التقرير الشهري لقسم السلامة والصحة المهنية - ${mAr}</h2></div>
      <table style="width:100%;border-collapse:collapse;font-size:11.5px;text-align:center;margin-bottom:16px;"><thead><tr style="background:#003366;color:#fff;"><th style="padding:8px;text-align:right;">البيان</th><th>${pmAr}</th><th>${mAr}</th><th>الفرق</th></tr></thead><tbody>${kpiRows}</tbody></table>
      <div style="height:210px;background:#fafafa;border:1px solid #ddd;padding:10px;border-radius:6px;margin-bottom:16px;"><canvas id="oshMonthlyDeptChart"></canvas></div>
      <div style="background:#dc3545;color:#fff;padding:6px 12px;border-radius:5px;font-weight:bold;font-size:12px;margin-bottom:6px;">حالات عدم المطابقة (المخاطر) المعلقة:</div>
      <ol style="margin:0 0 14px 0;padding-right:22px;line-height:1.7;">${(rep.pendingList || []).length ? rep.pendingList.map(x => `<li><b>${x.text}</b> <span style="color:#003366;">(${x.dept})</span></li>`).join('') : '<li>لا يوجد</li>'}</ol>
      <div style="background:#28a745;color:#fff;padding:6px 12px;border-radius:5px;font-weight:bold;font-size:12px;margin-bottom:6px;">حالات عدم المطابقة (المخاطر) التي تم تلافيها:</div>
      <ol style="margin:0 0 14px 0;padding-right:22px;line-height:1.7;">${(rep.rectifiedList || []).length ? rep.rectifiedList.map(x => `<li><b>${x.text}</b> <span style="color:#003366;">(${x.dept})</span></li>`).join('') : '<li>لا يوجد</li>'}</ol>
      <div style="border:1px solid #ccc;border-radius:6px;padding:12px;background:#f9fbfd;line-height:1.8;font-size:12px;">
        <div><b>الحوادث:</b> ${rep.accidentsText || 'لا يوجد'}</div>
        <div><b>الوقائع:</b> ${rep.occurrencesText || 'لا يوجد'}</div>
        <div><b>الاجتماعات:</b> ${rep.meetingsText || '-'}</div>
        <div><b>نتائج الفحص والمرور الدوري:</b><br>${(rep.periodicText || '').replace(/\n/g, '<br>')}</div>
        <div><b>إصابات العمل:</b> ${rep.injuriesText || 'لا يوجد'}</div>
      </div>
      <div style="margin-top:25px;text-align:left;padding-left:20px;font-weight:bold;"><div>إعداد: ${rep.preparedBy}</div><div style="color:#003366;">مسئول السلامة والصحة المهنية</div></div>
    </div>
  `;
  prevEl.style.display = 'block';

  if (oshMonthlyChart) oshMonthlyChart.destroy();
  const ctx = document.getElementById('oshMonthlyDeptChart')?.getContext('2d');
  if (ctx) {
    const labels = Object.keys(deptMap);
    oshMonthlyChart = new Chart(ctx, {
      type: 'bar',
      data: { labels: labels, datasets: [{ label: 'معلق', data: labels.map(l => deptMap[l].open), backgroundColor: '#dc3545' }, { label: 'تم', data: labels.map(l => deptMap[l].closed), backgroundColor: '#28a745' }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { title: { display: true, text: 'حالات عدم المطابقة ما تم وما هو معلق طبقاً للإدارة / الجهة' } } }
    });
  }
}

async function exportOshMonthlyPNG() {
  const el = document.getElementById('printable-osh-monthly-report');
  if (!el || el.style.display === 'none') return alert("اضغط على عرض التقرير أولاً!");
  const m = document.getElementById('oshExtractMonth')?.value || 'Report';
  const cvs = await window.rmfWithDesktopWidth(el, () => html2canvas(el, { scale: 1.8, useCORS: true, backgroundColor: '#ffffff' }), '840px');
  await window.rmfExportCanvas(cvs, `OSH_Monthly_${m}.png`, `التقرير الشهري للسلامة والصحة المهنية (${m})`);
}
async function exportOshMonthlyPDF() {
  const el = document.getElementById('printable-osh-monthly-report');
  if (!el || el.style.display === 'none') return alert("اضغط على عرض التقرير أولاً!");
  const m = document.getElementById('oshExtractMonth')?.value || 'Report';
  await window.rmfExportElementToPdf(el, `OSH_Monthly_${m}.pdf`, { margin: 0.25, filename: `OSH_Monthly_${m}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4' } }, `التقرير الشهري للسلامة والصحة المهنية (${m})`);
}
async function sendOshMonthlyEmail() {
  const mStr = document.getElementById('oshExtractMonth')?.value;
  const el = document.getElementById('printable-osh-monthly-report');
  if (!el || el.style.display === 'none') return alert("اضغط على عرض التقرير أولاً!");
  const cvs = await html2canvas(el, { scale: 1.5, useCORS: true, backgroundColor: '#ffffff' });
  const imgData = cvs.toDataURL('image/jpeg', 0.85);
  await fetch(window.API_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'sendReportEmail', sessionToken: getModuleSessionToken(), subject: `التقرير الشهري لقسم السلامة والصحة المهنية - ${mStr}`, htmlBody: `<div dir="rtl"><h2>التقرير الشهري لقسم السلامة والصحة المهنية - ${mStr}</h2><img src="cid:monthlyReportImage" style="max-width:100%;"></div>`, imageData: imgData, imageName: `OSH_Report_${mStr}.jpg` }) });
  alert("✅ تم إرسال التقرير بالإيميل بنجاح!");
}


window.initOshSection = initOshSection;
window.syncOshFromServer = syncOshFromServer;
window.switchOshMainTab = switchOshMainTab;
window.switchOshDailySubTab = switchOshDailySubTab;
window.switchOshMonthlySubTab = switchOshMonthlySubTab;
window.onOshChecklistToggle = onOshChecklistToggle;
window.addOshFindingRow = addOshFindingRow;
window.toggleOshFindingStatusBtn = toggleOshFindingStatusBtn;
window.submitOshDailyInspection = submitOshDailyInspection;
window.navOshDaily = navOshDaily;
window.loadOshDailyToForm = loadOshDailyToForm;
window.clearOshDailyForm = clearOshDailyForm;
window.copyOshDailyToToday = copyOshDailyToToday;
window.deleteOshDailyRecord = deleteOshDailyRecord;
window.previewOshDailyReport = previewOshDailyReport;
window.generateOshDailyPrintView = generateOshDailyPrintView;
window.exportOshDailyPNG = exportOshDailyPNG;
window.exportOshDailyPDF = exportOshDailyPDF;
window.loadOshMonthlyForm = loadOshMonthlyForm;
window.addOshMonthlyItemRow = addOshMonthlyItemRow;
window.recalcOshMonthlyDiff = recalcOshMonthlyDiff;
window.autoPopulateOshMonthly = autoPopulateOshMonthly;
window.saveOshMonthlyReport = saveOshMonthlyReport;
window.generateOshMonthlyPreview = generateOshMonthlyPreview;
window.exportOshMonthlyPNG = exportOshMonthlyPNG;
window.exportOshMonthlyPDF = exportOshMonthlyPDF;
window.sendOshMonthlyEmail = sendOshMonthlyEmail;

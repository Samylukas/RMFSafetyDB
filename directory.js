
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
 * Airport Phone Directory Module (directory.js)
 */

window.API_URL = window.API_URL || "https://script.google.com/macros/s/AKfycbxDScIUg6bc3SotrSqzXbVnYgsGMtGEo8_R_0x_sITYRsRjlqbvUiZI1y2fZxR8ifY/exec";
const CACHE_KEY = "rmf_phone_directory_cache";

let isDirAdmin = false;
let directoryData = [];
let currentActorName = "Admin";

function getSessionUserObj() {
  if (typeof currentLoggedInUser !== "undefined" && currentLoggedInUser && currentLoggedInUser.Username) {
    return currentLoggedInUser;
  }
  try {
    const s = (sessionStorage.getItem("rmf_user") || localStorage.getItem("rmf_user_persist"));
    return s ? JSON.parse(s) : null;
  } catch (e) {
    return null;
  }
}

window.receiveDirectoryFromAppData = function (dirList) {
  if (Array.isArray(dirList) && dirList.length > 0) {
    directoryData = dirList;
    window.globalDirectoryData = dirList;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(directoryData)); } catch (e) {}
    renderTable(directoryData);
    populateDeptDatalist(directoryData);
  }
};

window.openDirExternalLink = function (e, url) {
  if (e) e.preventDefault();
  if (!url) return;
  try {
    if (url.startsWith("tel:")) {
      window.location.href = url;
    } else {
      const w = window.open(url, "_system");
      if (!w) window.open(url, "_blank", "noopener,noreferrer");
    }
  } catch (err) {
    window.location.href = url;
  }
};

window.initDirectorySection = function () {
  const uObj = getSessionUserObj();
  const unlockBtn = document.getElementById("admin-unlock-btn");
  if (uObj && uObj.Username) {
    currentActorName = uObj.Username;
    const role = (uObj.Role || "").toLowerCase();
    if (unlockBtn) unlockBtn.style.display = role.includes("admin") ? "inline-flex" : "none";
  } else {
    if (unlockBtn) unlockBtn.style.display = "none";
  }
  if (Array.isArray(window.globalDirectoryData) && window.globalDirectoryData.length > 0) {
    window.receiveDirectoryFromAppData(window.globalDirectoryData);
  } else {
    window.loadData(false);
  }
};

function dirLogout() {
  if (typeof logout === "function") { logout(); return; }
  try { sessionStorage.removeItem("rmf_user"); sessionStorage.removeItem("rmf_session_token"); localStorage.removeItem("rmf_user_persist"); localStorage.removeItem("rmf_session_token_persist"); } catch (e) {}
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const uObj = getSessionUserObj();
  if (uObj && uObj.Username) {
    currentActorName = uObj.Username;
    const role = (uObj.Role || "").toLowerCase();
    if (role.includes("admin")) {
      const unlockBtn = document.getElementById("admin-unlock-btn");
      if (unlockBtn) unlockBtn.style.display = "inline-flex";
    }
  }

  let clicks = 0;
  let clickTimer = null;
  const logo = document.getElementById("secret-logo");
  if (logo) {
    logo.addEventListener("click", () => {
      clicks++;
      clearTimeout(clickTimer);
      clickTimer = setTimeout(() => { clicks = 0; }, 1200);
      if (clicks === 3) {
        clicks = 0;
        if (isDirAdmin) return alert("أنت بالفعل في وضع التعديل!");
        const sessUser = getSessionUserObj();
        if (sessUser && (sessUser.Role || "").toLowerCase().includes("admin")) {
          window.enableAdminDirectoryMode();
        } else {
          alert("⚠️ وضع تعديل دليل الهاتف مخصص لمدير النظام (Admin) فقط!");
        }
      }
    });
  }

  if (getModuleSessionToken()) window.loadData(false);
});

window.enableAdminDirectoryMode = function () {
  if (!navigator.onLine) return alert("لا يمكن تفعيل وضع التعديل بدون اتصال بالإنترنت!");
  const sessUser = getSessionUserObj();
  if (!sessUser || !(sessUser.Role || "").toLowerCase().includes("admin")) {
    return alert("⚠️ هذه الصلاحية مخصصة لمدير النظام (Admin) فقط!");
  }
  isDirAdmin = true;
  currentActorName = sessUser.Username || "Admin";
  const unlockBtn = document.getElementById("admin-unlock-btn");
  if (unlockBtn) unlockBtn.style.display = "none";
  document.getElementById("add-btn").style.display = "inline-flex";
  document.getElementById("exit-admin-btn").style.display = "inline-flex";
  document.querySelectorAll(".action-cell").forEach(cell => cell.style.display = "table-cell");
};

window.exitAdminMode = function () {
  isDirAdmin = false;
  document.getElementById("add-btn").style.display = "none";
  document.getElementById("exit-admin-btn").style.display = "none";
  document.querySelectorAll(".action-cell").forEach(cell => cell.style.display = "none");
  const sessUser = getSessionUserObj();
  if (sessUser && (sessUser.Role || "").toLowerCase().includes("admin")) {
    const unlockBtn = document.getElementById("admin-unlock-btn");
    if (unlockBtn) unlockBtn.style.display = "inline-flex";
  }
};

window.triggerPrint = async function () {
  if (typeof window.isMobileAppOrDevice === "function" && window.isMobileAppOrDevice()) {
    const tblBox = document.querySelector("#directory-section .table-container");
    if (!tblBox) return alert("لا توجد بيانات للطباعة!");
    try {
      const cvs = await window.rmfWithDesktopWidth(tblBox, () => html2canvas(tblBox, { scale: 1.8, useCORS: true, backgroundColor: "#ffffff" }), "820px");
      await window.rmfExportCanvas(cvs, "Marsa_Alam_Airport_Phone_Directory.png", "دليل هاتف مطار مرسى علم الدولي");
    } catch (err) {
      alert("حدث خطأ أثناء تجهيز صورة الدليل.");
    }
    return;
  }
  setTimeout(() => { window.print(); }, 100);
};

window.formatMobileInput = function (input) {
  let value = input.value.replace(/\D/g, "");
  if (value.length > 11) value = value.substring(0, 11);
  let formatted = "";
  if (value.length > 0) {
    formatted = value.substring(0, 4);
    if (value.length > 4) formatted += " " + value.substring(4, 7);
    if (value.length > 7) formatted += " " + value.substring(7, 11);
  }
  input.value = formatted;
};

function fetchDirectoryJsonp(actionName) {
  return new Promise((resolve, reject) => {
    const cb = "jsonpDir_" + actionName + "_" + Math.round(1000000 * Math.random());
    const s = document.createElement("script");
    const timer = setTimeout(() => {
      delete window[cb];
      if (s.parentNode) s.parentNode.removeChild(s);
      reject(new Error("Timeout"));
    }, 9000);

    window[cb] = function (d) {
      clearTimeout(timer);
      delete window[cb];
      if (s.parentNode) s.parentNode.removeChild(s);
      if (d && d.status === "success" && Array.isArray(d.directory) && d.directory.length > 0) {
        resolve(d.directory);
      } else if (Array.isArray(d) && d.length > 0) {
        resolve(d);
      } else {
        reject(new Error("Empty/Invalid JSONP"));
      }
    };

    s.src = appendModuleToken(window.API_URL + "?action=" + actionName + "&_t=" + Date.now() + "&callback=" + cb);
    s.onerror = () => {
      clearTimeout(timer);
      delete window[cb];
      if (s.parentNode) s.parentNode.removeChild(s);
      reject(new Error("Script load error"));
    };
    document.body.appendChild(s);
  });
}

async function fetchDirectoryViaGet() {
  const res = await fetch(appendModuleToken(window.API_URL + "?action=getDirectoryOnly&_t=" + Date.now()), { method: "GET" });
  const d = await res.json();
  if (d && d.status === "success" && Array.isArray(d.directory) && d.directory.length > 0) return d.directory;
  if (Array.isArray(d) && d.length > 0) return d;
  throw new Error("Empty GET");
}

async function fetchDirectoryViaPost() {
  const res = await fetch(window.API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "getDirectory", sessionToken: getModuleSessionToken() })
  });
  const d = await res.json();
  if (d && d.status === "success" && Array.isArray(d.directory) && d.directory.length > 0) return d.directory;
  throw new Error("Empty POST");
}

function firstNonEmptyPromise(promises) {
  return new Promise((resolve, reject) => {
    let rejectedCount = 0;
    const total = promises.length;
    promises.forEach(p => {
      Promise.resolve(p).then(val => {
        if (Array.isArray(val) && val.length > 0) resolve(val);
        else {
          rejectedCount++;
          if (rejectedCount >= total) reject(new Error("All failed"));
        }
      }).catch(() => {
        rejectedCount++;
        if (rejectedCount >= total) reject(new Error("All failed"));
      });
    });
  });
}

window.loadData = async function (isRefresh = false) {
  let cachedData = null;
  if (Array.isArray(window.globalDirectoryData) && window.globalDirectoryData.length > 0) {
    cachedData = window.globalDirectoryData;
  } else {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) cachedData = parsed;
      }
    } catch (e) {}
  }

  if (cachedData && Array.isArray(cachedData) && cachedData.length > 0 && !isRefresh) {
    directoryData = cachedData;
    renderTable(directoryData);
    populateDeptDatalist(directoryData);
  }

  const tb = document.getElementById("table-body");
  if (isRefresh || (!directoryData || directoryData.length === 0)) {
    if (tb) tb.innerHTML = '<tr><td colspan="6" class="loading"><i class="fa-solid fa-spinner fa-spin"></i> جاري تحميل بيانات دليل الهاتف...</td></tr>';
  }

  try {
    const list = await firstNonEmptyPromise([
      fetchDirectoryViaPost(),
      fetchDirectoryViaGet(),
      fetchDirectoryJsonp("getDirectoryOnly"),
      fetchDirectoryJsonp("getAppData")
    ]);
    if (Array.isArray(list) && list.length > 0) {
      directoryData = list;
      window.globalDirectoryData = list;
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(directoryData)); } catch (e) {}
      renderTable(directoryData);
      populateDeptDatalist(directoryData);
    }
  } catch (err) {
    if ((!directoryData || directoryData.length === 0) && tb) {
      tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px;color:#dc3545;font-weight:bold;">تعذر سحب البيانات حالياً (تحقق من الاتصال). <button type="button" onclick="forceRefreshData()" style="background:#6f42c1;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;margin-right:8px;font-family:Cairo,sans-serif;">إعادة المحاولة</button></td></tr>';
    }
  }
};

window.forceRefreshData = function () {
  window.loadData(true);
};

function populateDeptDatalist(data) {
  const dl = document.getElementById("dirDeptsList");
  if (!dl) return;
  const set = new Set();
  data.forEach(r => {
    if (r.Department && String(r.Department).trim()) set.add(String(r.Department).trim());
  });
  dl.innerHTML = Array.from(set).map(d => `<option value="${d.replace(/"/g, "&quot;")}"></option>`).join("");
}

function renderTable(data) {
  const tbody = document.getElementById("table-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="padding:15px;color:#777;font-weight:bold;">لا توجد بيانات مطابقة</td></tr>';
    return;
  }

  let groupedData = {};
  data.forEach(row => {
    let dept = (row.Department || "إدارات أخرى").toString().trim();
    if (!groupedData[dept]) groupedData[dept] = [];
    groupedData[dept].push(row);
  });

  let counter = 1;
  for (const [dept, employees] of Object.entries(groupedData)) {
    tbody.innerHTML += `<tr class="dept-row"><td colspan="6">${escModHtml(dept)}</td></tr>`;
    employees.forEach(emp => {
      let empId = emp.ID || emp.id || ("ROW-" + counter);
      let extVal = emp.EXT !== undefined ? emp.EXT : (emp.Ext || "");
      let mobileStr = emp.Mobile ? String(emp.Mobile).trim() : "";
      let mobileRaw = mobileStr.replace(/\D/g, "");

      let waNumber = mobileRaw;
      if (waNumber.startsWith("0")) waNumber = "20" + waNumber.substring(1);

      let mobileContent = "-";
      if (mobileRaw) {
        mobileContent = `
          <div class="mobile-cell">
            <span class="mobile-number-text">${escModHtml(mobileStr)}</span>
            <div class="quick-actions">
              <a href="tel:${mobileRaw}" onclick="openDirExternalLink(event, 'tel:${mobileRaw}')" class="action-btn-call" title="اتصال"><i class="fas fa-phone-alt"></i></a>
              <a href="https://wa.me/${waNumber}" onclick="openDirExternalLink(event, 'https://wa.me/${waNumber}')" class="action-btn-wa" title="واتساب"><i class="fab fa-whatsapp"></i></a>
            </div>
          </div>
        `;
      }

      tbody.innerHTML += `
        <tr>
          <td>${counter}</td>
          <td style="font-weight:bold;">${escModHtml(emp.Name || "")}</td>
          <td>${escModHtml(emp.Role || "")}</td>
          <td style="color: var(--danger-red); font-weight: bold;" dir="ltr">${escModHtml(extVal)}</td>
          <td>${mobileContent}</td>
          <td class="action-cell">
            <div class="action-btns">
              <button type="button" class="btn-icon btn-edit" onclick="editRecord('${String(empId).replace(/'/g, "\\'")}')" title="تعديل"><i class="fas fa-pen"></i></button>
              <button type="button" class="btn-icon btn-delete" onclick="deleteRecord('${String(empId).replace(/'/g, "\\'")}')" title="حذف"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
      counter++;
    });
  }

  if (isDirAdmin) {
    document.querySelectorAll(".action-cell").forEach(cell => cell.style.display = "table-cell");
  }
}

window.filterTable = function () {
  const input = (document.getElementById("search-input")?.value || "").toLowerCase();
  const clrBtn = document.getElementById("clear-search-btn");
  if (clrBtn) clrBtn.style.display = input.length > 0 ? "block" : "none";

  const filteredData = directoryData.filter(row => {
    const extVal = row.EXT !== undefined ? row.EXT : (row.Ext || "");
    return (row.Name && String(row.Name).toLowerCase().includes(input)) ||
           (row.Role && String(row.Role).toLowerCase().includes(input)) ||
           (row.Department && String(row.Department).toLowerCase().includes(input)) ||
           (extVal && String(extVal).toLowerCase().includes(input)) ||
           (row.Mobile && String(row.Mobile).toLowerCase().includes(input));
  });
  renderTable(filteredData);
};

window.clearSearch = function () {
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.value = "";
    searchInput.focus();
  }
  window.filterTable();
};

window.openModal = function (id = null) {
  if (!isDirAdmin) return alert("⚠️ هذه الصلاحية مخصصة لمدير النظام (Admin) فقط!");
  document.getElementById("admin-modal").style.display = "flex";
  if (id) {
    document.getElementById("modal-title").innerText = "تعديل بيانات الموظف / الجهة";
    const emp = directoryData.find(e => String(e.ID) === String(id));
    if (emp) {
      document.getElementById("emp-id").value = emp.ID;
      document.getElementById("emp-dept").value = emp.Department || "";
      document.getElementById("emp-name").value = emp.Name || "";
      document.getElementById("emp-role").value = emp.Role || "";
      document.getElementById("emp-ext").value = emp.EXT !== undefined ? emp.EXT : (emp.Ext || "");
      const mobileInput = document.getElementById("emp-mobile");
      mobileInput.value = emp.Mobile || "";
      window.formatMobileInput(mobileInput);
    }
  } else {
    document.getElementById("modal-title").innerText = "إضافة رقم جديد للدليل";
    document.querySelectorAll(".dir-modal-content input[type='text']").forEach(i => i.value = "");
    document.getElementById("emp-id").value = "DIR-" + Date.now();
  }
};

window.closeModal = function () {
  document.getElementById("admin-modal").style.display = "none";
};

window.editRecord = function (id) {
  window.openModal(id);
};

window.saveRecord = async function () {
  if (!navigator.onLine) return alert("لا يمكنك إضافة أو تعديل بيانات وأنت غير متصل بالإنترنت!");
  if (!isDirAdmin) return alert("⚠️ صلاحية مرفوضة: للمدير فقط.");

  const id = document.getElementById("emp-id").value;
  const dept = document.getElementById("emp-dept").value.trim() || "إدارات أخرى";
  const name = document.getElementById("emp-name").value.trim();
  const role = document.getElementById("emp-role").value.trim();
  const ext = document.getElementById("emp-ext").value.trim();
  const mobile = document.getElementById("emp-mobile").value.trim();

  if (!name) return alert("يرجى إدخال الاسم!");

  const isEdit = directoryData.some(e => String(e.ID) === String(id));
  const payload = {
    action: isEdit ? "editDirectory" : "addDirectory",
    sessionToken: getModuleSessionToken(),
    performedBy: currentActorName,
    id: id,
    department: dept,
    name: name,
    role: role,
    ext: ext,
    mobile: mobile
  };

  window.closeModal();
  document.getElementById("table-body").innerHTML = '<tr><td colspan="6" class="loading"><i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ والمزامنة...</td></tr>';

  try {
    await fetch(window.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (isEdit) {
      const idx = directoryData.findIndex(e => String(e.ID) === String(id));
      if (idx > -1) directoryData[idx] = { ID: id, Department: dept, Name: name, Role: role, EXT: ext, Mobile: mobile };
    } else {
      directoryData.push({ ID: id, Department: dept, Name: name, Role: role, EXT: ext, Mobile: mobile });
    }
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(directoryData)); } catch (e) {}
    renderTable(directoryData);
    populateDeptDatalist(directoryData);
    setTimeout(() => window.forceRefreshData(), 1500);
  } catch (err) {
    alert("حدث خطأ أثناء الحفظ!");
    renderTable(directoryData);
  }
};

window.deleteRecord = async function (id) {
  if (!navigator.onLine) return alert("لا يمكنك حذف بيانات وأنت غير متصل بالإنترنت!");
  if (!isDirAdmin) return alert("⚠️ صلاحية مرفوضة: للمدير فقط.");

  const emp = directoryData.find(e => String(e.ID) === String(id));
  const label = emp ? `${emp.Name} (${emp.Department})` : id;
  if (!confirm(`⚠️ هل أنت متأكد من حذف (${label}) من دليل الهاتف؟`)) return;

  document.getElementById("table-body").innerHTML = '<tr><td colspan="6" class="loading"><i class="fa-solid fa-spinner fa-spin"></i> جاري الحذف...</td></tr>';

  try {
    await fetch(window.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "deleteDirectory",
        sessionToken: getModuleSessionToken(),
        performedBy: currentActorName,
        id: id,
        name: emp ? emp.Name : "",
        department: emp ? emp.Department : ""
      })
    });
    directoryData = directoryData.filter(e => String(e.ID) !== String(id));
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(directoryData)); } catch (e) {}
    renderTable(directoryData);
    setTimeout(() => window.forceRefreshData(), 1500);
  } catch (err) {
    alert("حدث خطأ أثناء الحذف!");
    renderTable(directoryData);
  }
};

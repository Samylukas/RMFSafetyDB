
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
 * Consolidated General Department Monthly Report (general-report.js)
 */

window.API_URL = window.API_URL || "https://script.google.com/macros/s/AKfycbxDScIUg6bc3SotrSqzXbVnYgsGMtGEo8_R_0x_sITYRsRjlqbvUiZI1y2fZxR8ifY/exec";

const SPI_CONFIG_GR = [
  { category: "Post-crash fires", items: ["Airport firefighting services’ decreased (ICAO Airports firefighting categories)", "Reported inadequate equipment or resources (fire trucks, fire tools, etc.)", "Reported unqualified personnel (firefighters - Airport familiarization)", "Reported unqualified personnel (firefighters - Tactical training)"] },
  { category: "Precursors to Runway Incursion (RI) (HRC)", items: ["Failures or defects regarding signage found during routine inspection affect operation", "Failures or defects regarding lighting found during routine inspection affect operation", "Reported traffic not comply with mandatory runway stop sign/ lights / markings", "Reported disturbed ground frequency between ATC & vehicles (Follow-me Cars)", "Unauthorized or uncoordinated movement of vehicles or personnel near runways"] },
  { category: "Taxiway & Apron", items: ["Reported inadequate signage on TWY", "Reported inadequate signage on apron", "Reported inadequate lights on TWY", "Reported inadequate lights on apron", "Reported inadequate markings on TWY", "Reported inadequate markings on apron", "Reported lack of information signs", "Reported violating limited speed by vehicles on apron", "Reported walking across aprons", "Violations to low visibility procedures", "Unauthorized or uncoordinated movement of vehicles or personnel on aprons/ taxiways"] },
  { category: "Airport Operation", items: ["Reported ground collision with equipment/ aircraft/ vehicle", "Reported airport ground equipment malfunctions", "Reported airport electricity malfunctions", "Reported failures of SMGCS “surface movement guidance and control systems”"] },
  { category: "Bird / Wildlife", items: ["Reported birds strike", "Reported fencing openings", "Reported other defective protective devices", "Reported source of attraction such as (water, food, etc. ) in or around the airport", "Reported presence of weeds", "Observed birds /wildlife in or near airport"] },
  { category: "Foreign object debris (FOD)", items: ["Inspections in which FOD was detected (RWY)", "Inspections in which FOD was detected ( Taxiway)", "Inspections in which FOD was detected(Apron)"] },
  { category: "Emergency procedures", items: ["Carried out emergency procedures (fuel leak, engine fire, etc.)", "Delayed response to emergency (fuel leak, engine fire, etc.)"] },
  { category: "Laser", items: ["Reported observed laser beam"] },
  { category: "Reporting / safety awareness", items: ["Number of received safety reports", "Number of closed safety reports"] }
];

const DEFAULT_GR_RECOMMENDATIONS = [
  "استكمال تأمين اللوحات الكهربائية بالمحطات الفرعية بنظام Fire Search واستبدال نظام الماتيك بنظام إطفاء تلقائي CO2.",
  "ضرورة تأمين ساحة انتظار الأتوبيسات والسيارات بالوسائل الإطفائية المناسبة.",
  "استكمال تأمين غرفة سيرفرات إنارة الممرات بالدور الرابع بمبنى برج المراقبة الجوية بالوسائل الإطفائية المناسبة.",
  "توفير مكان واحد مخزن طوارئ لتجميع كل معدات الطوارئ لسهولة المناولة أثناء حالات الطوارئ (تم إدراجه في مشروع الصالات الجديدة).",
  "ضرورة سمكرة ودهان جسم سيارة الإطفاء رقم (4 - 5) لعدم انتشار الصدأ في باقي أجزاء السيارة.",
  "استكمال أعمال الصيانة الخاصة بملء الفواصل المطاطية للبلاطات الخرسانية بساحة وقوف الطائرات (جاري)."
];

const CRITERIA_LIST_GR = [
  "Communication Tower", "Communication Ground", "VOR-DME", "RNP APR 33_15",
  "Aeronautical Beacon", "Approach Lighting System", "PAPI System", "Wind Cone",
  "Apron Marking", "Apron Lighting", "Apron Signs", "APRON Stands Size",
  "G.H Performance", "Fuelling Performance", "Marshall Services", "RFF Team performance",
  "Runway Marking", "Runway Lighting", "Runway Signs", "RWY Brakes Action",
  "RWY Evaluating Pavement", "Taxi Way Marking", "Taxi Way Lighting", "Taxi Way Signs",
  "TWY Brakes Action", "TWY Evaluating Pavement", "Stop Bars", "Weather",
  "Wildlife", "Bird Strike", "FOD"
];

const FOD_LOCATIONS_GR = [
  { loc: "Aircraft Stands Area", area: "53.125 M²" },
  { loc: "GSE Area", area: "4152 M²" },
  { loc: "Arrival & Departures Gates", area: "2420 M²" },
  { loc: "Around Aprons Gas station", area: "2539 M²" }
];

let grAppData = {
  surveys: [],
  daily: [],
  incidents: [],
  fod: [],
  movements: [],
  cdDaily: [],
  cdMonthly: {},
  oshDaily: [],
  oshMonthly: {},
  envDaily: [],
  envMonthly: {}
};

const grBarValueLabelPlugin = {
  id: 'grBarValueLabels',
  afterDatasetsDraw(chart) {
    if (chart.config.type !== 'bar') return;
    const { ctx } = chart;
    ctx.save();
    ctx.font = 'bold 9.5px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    chart.data.datasets.forEach((ds, dsIdx) => {
      const meta = chart.getDatasetMeta(dsIdx);
      if (meta.hidden) return;
      meta.data.forEach((bar, idx) => {
        const val = ds.data[idx];
        if (val !== null && val !== undefined) {
          ctx.fillStyle = '#111827';
          const disp = Number.isInteger(val) ? String(val) : Number(val).toFixed(3);
          ctx.fillText(disp, bar.x, bar.y - 2);
        }
      });
    });
    ctx.restore();
  }
};

let grChartInstances = [];
let grLiveFetchPromise = null;

function initGeneralReportSection() {
  const curMonth = new Date().toISOString().slice(0, 7);
  if (document.getElementById('grMonth') && !document.getElementById('grMonth').value) {
    document.getElementById('grMonth').value = curMonth;
  }
  const recBox = document.getElementById('gr-recommendations-box');
  if (recBox && recBox.children.length === 0) {
    recBox.innerHTML = DEFAULT_GR_RECOMMENDATIONS.map(r => buildGrRecRow(r)).join('');
  }
  loadLocalCachesForGr();
  fetchLiveAllDataForGr();
}

document.addEventListener('DOMContentLoaded', () => {
  const curMonth = new Date().toISOString().slice(0, 7);
  if (document.getElementById('grMonth')) document.getElementById('grMonth').value = curMonth;

  const recBox = document.getElementById('gr-recommendations-box');
  if (recBox) {
    recBox.innerHTML = DEFAULT_GR_RECOMMENDATIONS.map(r => buildGrRecRow(r)).join('');
  }

  loadLocalCachesForGr();
  fetchLiveAllDataForGr();
});

function buildGrRecRow(txt) {
  return `
    <div class="gr-rec-row" style="display:flex;gap:8px;margin-bottom:8px;align-items:center;">
      <input type="text" class="gr-rec-inp" value="${(txt || '').replace(/"/g, '&quot;')}" placeholder="اكتب التوصية..." style="flex:1;padding:7px 10px;border:1px solid #ccc;border-radius:5px;font-weight:bold;">
      <button type="button" onclick="this.closest('.gr-rec-row').remove()" style="background:#dc3545;color:#fff;border:none;padding:7px 10px;border-radius:5px;cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
    </div>
  `;
}

function addGrRecommendationRow() {
  document.getElementById('gr-recommendations-box')?.insertAdjacentHTML('beforeend', buildGrRecRow(''));
}

function normalizeYearMonth(val) {
  if (!val) return '';
  let s = String(val).trim();
  if (s.includes('T')) s = s.split('T')[0];
  let m1 = s.match(/^(\d{4})[-\/](\d{1,2})/);
  if (m1) return `${m1[1]}-${String(m1[2]).padStart(2, '0')}`;
  let m2 = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (m2) return `${m2[3]}-${String(m2[2]).padStart(2, '0')}`;
  let dt = new Date(val);
  if (!isNaN(dt.getTime())) {
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  }
  return '';
}

function normalizeDateStr(val) {
  if (!val) return '';
  let s = String(val).trim();
  if (s.includes('T')) return s.split('T')[0];
  let m1 = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (m1) return `${m1[1]}-${String(m1[2]).padStart(2, '0')}-${String(m1[3]).padStart(2, '0')}`;
  let m2 = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (m2) return `${m2[3]}-${String(m2[2]).padStart(2, '0')}-${String(m2[1]).padStart(2, '0')}`;
  return s;
}

function formatGrTrendBadge(curVal, prevVal, higherBetter, unit = "", pad2 = true) {
  let c = parseFloat(curVal);
  let p = parseFloat(prevVal);
  if (isNaN(c)) c = 0;
  if (isNaN(p)) p = 0;
  let diff = c - p;
  let isFloat = unit.toLowerCase().includes("kg") || unit.includes("كجم");

  if (Math.abs(diff) < 0.0001) {
    let zeroTxt = isFloat ? `0.000 ${unit}`.trim() : (pad2 ? `00 ${unit}`.trim() : `0 ${unit}`.trim());
    return `<span style="color:#0d6efd;font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">${zeroTxt} <i class="fa-solid fa-arrow-right"></i></span>`;
  }

  let isPositive = diff > 0;
  let isGood = higherBetter ? isPositive : !isPositive;
  let clr = isGood ? "#28a745" : "#dc3545";
  let ico = isPositive ? "fa-arrow-up" : "fa-arrow-down";
  let absFormatted = isFloat
    ? Math.abs(diff).toFixed(3)
    : (pad2 ? String(Math.abs(Math.round(diff))).padStart(2, '0') : Math.abs(Math.round(diff)).toLocaleString());

  return `<span style="color:${clr};font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">${absFormatted} ${unit} <i class="fa-solid ${ico}"></i></span>`;
}

function loadLocalCachesForGr() {
  try {
    const lsSurveys = JSON.parse(localStorage.getItem('rmf_surveys') || '[]');
    const lsDaily = JSON.parse(localStorage.getItem('rmf_daily_inspections') || '[]');
    const lsInc = JSON.parse(localStorage.getItem('rmf_incidents') || '[]');
    const lsFod = JSON.parse(localStorage.getItem('rmf_fod') || '[]');
    const lsMov = JSON.parse(localStorage.getItem('rmf_movements') || '[]');
    const lsCdD = JSON.parse(localStorage.getItem('rmf_cd_daily') || '[]');
    const lsCdM = JSON.parse(localStorage.getItem('rmf_cd_monthly') || '{}');
    const lsOshD = JSON.parse(localStorage.getItem('rmf_osh_daily') || '[]');
    const lsOshM = JSON.parse(localStorage.getItem('rmf_osh_monthly') || '{}');
    const lsEnvD = JSON.parse(localStorage.getItem('rmf_env_daily') || '[]');
    const lsEnvM = JSON.parse(localStorage.getItem('rmf_env_monthly') || '{}');

    grAppData.surveys = (typeof globalSurveys !== 'undefined' && Array.isArray(globalSurveys) && globalSurveys.length) ? globalSurveys : lsSurveys;
    grAppData.daily = (typeof globalDailyInspections !== 'undefined' && Array.isArray(globalDailyInspections) && globalDailyInspections.length) ? globalDailyInspections : lsDaily;
    grAppData.incidents = (typeof globalIncidents !== 'undefined' && Array.isArray(globalIncidents) && globalIncidents.length) ? globalIncidents : lsInc;
    grAppData.fod = (typeof globalFod !== 'undefined' && Array.isArray(globalFod) && globalFod.length) ? globalFod : lsFod;
    grAppData.movements = lsMov;
    grAppData.cdDaily = (typeof globalCivilDefenseDaily !== 'undefined' && Array.isArray(globalCivilDefenseDaily) && globalCivilDefenseDaily.length) ? globalCivilDefenseDaily : lsCdD;
    grAppData.cdMonthly = (typeof globalCivilDefenseMonthly !== 'undefined' && globalCivilDefenseMonthly && Object.keys(globalCivilDefenseMonthly).length) ? globalCivilDefenseMonthly : lsCdM;
    grAppData.oshDaily = (typeof globalOshDaily !== 'undefined' && Array.isArray(globalOshDaily) && globalOshDaily.length) ? globalOshDaily : lsOshD;
    grAppData.oshMonthly = (typeof globalOshMonthly !== 'undefined' && globalOshMonthly && Object.keys(globalOshMonthly).length) ? globalOshMonthly : lsOshM;
    grAppData.envDaily = (typeof globalEnvDaily !== 'undefined' && Array.isArray(globalEnvDaily) && globalEnvDaily.length) ? globalEnvDaily : lsEnvD;
    grAppData.envMonthly = (typeof globalEnvMonthly !== 'undefined' && globalEnvMonthly && Object.keys(globalEnvMonthly).length) ? globalEnvMonthly : lsEnvM;
  } catch (e) {}
}

function applyServerPayloadToGr(d) {
  if (!d || d.status !== 'success') return false;
  if (Array.isArray(d.surveys)) { grAppData.surveys = d.surveys; try { localStorage.setItem('rmf_surveys', JSON.stringify(d.surveys)); } catch (e) {} }
  if (Array.isArray(d.incidents)) { grAppData.incidents = d.incidents; try { localStorage.setItem('rmf_incidents', JSON.stringify(d.incidents)); } catch (e) {} }
  if (Array.isArray(d.fod)) { grAppData.fod = d.fod; try { localStorage.setItem('rmf_fod', JSON.stringify(d.fod)); } catch (e) {} }
  if (Array.isArray(d.movements)) { grAppData.movements = d.movements; try { localStorage.setItem('rmf_movements', JSON.stringify(d.movements)); } catch (e) {} }
  if (Array.isArray(d.daily)) {
    let rMap = {};
    d.daily.forEach(row => {
      let repId = row.Report_ID;
      if (!rMap[repId]) {
        rMap[repId] = { id: repId, date: normalizeDateStr(row.Date), shift: row.Shift, findings: [] };
      }
      if (row.Category && row.Category !== "لا توجد ملاحظات") {
        let rawSt = String(row.Status || '').trim();
        let isCl = rawSt === 'مغلق' || rawSt.toLowerCase() === 'closed' || String(row.Corrective_Action || '').includes('تم تلافي');
        rMap[repId].findings.push({
          category: row.Category, item: row.Finding_Item, location: row.Location,
          responsible: row.Responsible, note: row.Corrective_Action || '', status: isCl ? 'مغلق' : 'مفتوح'
        });
      }
    });
    grAppData.daily = Object.values(rMap);
    try { localStorage.setItem('rmf_daily_inspections', JSON.stringify(grAppData.daily)); } catch (e) {}
  }
  if (Array.isArray(d.cdDaily) && d.cdDaily.length > 0) grAppData.cdDaily = d.cdDaily;
  if (d.cdMonthly && typeof d.cdMonthly === 'object' && Object.keys(d.cdMonthly).length > 0) grAppData.cdMonthly = d.cdMonthly;
  if (Array.isArray(d.oshDaily) && d.oshDaily.length > 0) grAppData.oshDaily = d.oshDaily;
  if (d.oshMonthly && typeof d.oshMonthly === 'object' && Object.keys(d.oshMonthly).length > 0) grAppData.oshMonthly = d.oshMonthly;
  if (Array.isArray(d.envDaily) && d.envDaily.length > 0) grAppData.envDaily = d.envDaily;
  if (d.envMonthly && typeof d.envMonthly === 'object' && Object.keys(d.envMonthly).length > 0) grAppData.envMonthly = d.envMonthly;
  return true;
}

function fetchLiveAllDataForGr() {
  if (!getModuleSessionToken()) return Promise.resolve(false);
  if (grLiveFetchPromise) return grLiveFetchPromise;
  grLiveFetchPromise = new Promise(resolve => {
    let finished = false;
    const finish = (ok) => {
      if (finished) return;
      finished = true;
      grLiveFetchPromise = null;
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 5000);

    // 1. JSONP
    const cb = 'jsonpGr_' + Math.round(100000 * Math.random());
    window[cb] = function (d) {
      clearTimeout(timer);
      const ok = applyServerPayloadToGr(d);
      delete window[cb];
      finish(ok);
    };
    const s = document.createElement('script');
    s.src = appendModuleToken(window.API_URL + '?action=getAppData&_t=' + Date.now() + '&callback=' + cb);
    s.onerror = () => { delete window[cb]; };
    document.body.appendChild(s);

    // 2. Direct GET fetch in parallel
    fetch(appendModuleToken(window.API_URL + '?action=getAppData&_t=' + Date.now()), { method: 'GET' })
      .then(r => r.json())
      .then(d => {
        if (applyServerPayloadToGr(d)) {
          clearTimeout(timer);
          finish(true);
        }
      })
      .catch(() => {});
  });
  return grLiveFetchPromise;
}

function getPrevMonthStr(ms) {
  let p = ms.split('-'), d = new Date(parseInt(p[0]), parseInt(p[1]) - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

async function fetchSpiForYearGr(year) {
  const yStr = String(year || '2026');
  if (window.globalSpiRecords && window.globalSpiRecords[yStr] && window.globalSpiRecords[yStr].movements) {
    return window.globalSpiRecords[yStr];
  }
  try {
    let ls = localStorage.getItem('spi_records_' + yStr);
    if (ls) {
      let pLs = JSON.parse(ls);
      if (pLs && pLs.movements) return pLs;
    }
  } catch (e) {}
  try {
    const tok = getModuleSessionToken();
    if (tok) {
      const r = await fetch(window.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'getSPIData', sessionToken: tok, year: yStr })
      });
      const j = await r.json();
      if (j && j.status === 'success' && j.data) {
        window.globalSpiRecords = window.globalSpiRecords || {};
        window.globalSpiRecords[yStr] = j.data;
        try { localStorage.setItem('spi_records_' + yStr, JSON.stringify(j.data)); } catch (e) {}
        return j.data;
      }
    }
  } catch (e) {}
  return { movements: {}, events: {} };
}

function pageHeaderBanner() {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #003366;padding-bottom:8px;margin-bottom:14px;flex-shrink:0;">
      <div style="text-align:right;font-size:11px;font-weight:bold;color:#003366;">
        إيماك مرسى علم<br>لإدارة وتشغيل المطارات (ش.م.م)<br>مطار مرسى علم الدولي
      </div>
      <div><img src="LOGO-removebg-preview (1).png" style="height:54px;"></div>
      <div style="text-align:left;direction:ltr;font-size:10px;font-weight:bold;color:#003366;">
        EMAK Marsa Alam<br>For Management and Operation Airports (S.A.E)
      </div>
    </div>
  `;
}

function pageFooterBanner(pageNum, totalPages = 10) {
  return `
    <div class="gr-page-footer">
      <div style="text-align:right;font-weight:bold;color:#333;">
        الكيلو (65) جنوب مدينة القصير - طريق مرسى علم | تليفون: 065/3700020-29 &nbsp;|&nbsp; <span dir="ltr" style="color:#555;">65 km Southern El-Quseir City - Marsa Alam Highway</span>
      </div>
      <div style="text-align:left;direction:ltr;font-weight:900;color:#003366;white-space:nowrap;font-size:10.5px;">
        Page ${pageNum} of ${totalPages}
      </div>
    </div>
  `;
}

function resolveCdMonthly(monthKey) {
  if (grAppData.cdMonthly && grAppData.cdMonthly[monthKey]) {
    return JSON.parse(JSON.stringify(grAppData.cdMonthly[monthKey]));
  }
  let reps = (grAppData.cdDaily || []).filter(r => normalizeYearMonth(r.date) === monthKey);
  let pendObs = [], rectObs = [], recObs = [];
  let truckDef = 0, equipDef = 0, commDef = 0, bldgDef = 0;
  reps.forEach(rep => {
    (rep.trucks || []).forEach(t => { if (t.status !== 'صالح' || (t.note && t.note.trim())) { truckDef++; recObs.push({ text: `سيارة (${t.id}): ${t.note || t.status}`, date: rep.date }); } });
    (rep.rooms || []).forEach(r => { if (r.hazard !== 'لا يوجد' || (r.note && r.note.trim())) { bldgDef++; if (r.status === 'مغلق') rectObs.push({ text: `${r.room}: ${r.note}`, obsDate: rep.date, rectDate: r.rectDate || rep.date }); else pendObs.push({ text: `${r.room}: ${r.note}`, dept: r.responsible || 'الهندسة المدنية' }); } });
    (rep.comm || []).forEach(c => { if (c.condition !== 'صالح' || (c.note && c.note.trim())) { commDef++; if (c.status === 'مغلق') rectObs.push({ text: `${c.item}: ${c.note}`, obsDate: rep.date, rectDate: c.rectDate || rep.date }); else pendObs.push({ text: `${c.item}: ${c.note}`, dept: c.responsible || 'تكنولوجيا المعلومات' }); } });
    (rep.equip || []).forEach(eq => { if (eq.condition !== 'صالح' || (eq.note && eq.note.trim())) { equipDef++; if (eq.status === 'مغلق') rectObs.push({ text: `${eq.name}: ${eq.note}`, obsDate: rep.date, rectDate: eq.rectDate || rep.date }); else pendObs.push({ text: `${eq.name}: ${eq.note}`, dept: eq.responsible || 'الهندسة الميكانيكية' }); } });
    (rep.pendingNotes || []).forEach(pn => { if (pn.status === 'مغلق') rectObs.push({ text: pn.note, obsDate: pn.obsDate || rep.date, rectDate: pn.rectDate || rep.date }); else pendObs.push({ text: pn.note, dept: pn.dept || 'الإدارة الهندسية' }); });
  });
  return {
    kpis: { drills: 0, truckDefects: truckDef, equipDefects: equipDef, ppeDefects: 0, commDefects: commDef, bldgDefects: bldgDef, pendingTotal: pendObs.length, rectifiedTotal: rectObs.length, stockStatus: 'مطابق' },
    prevKpis: {}, trainings: [], recordedObs: recObs, rectifiedObs: rectObs, pendingObs: pendObs
  };
}

function resolveOshMonthly(monthKey) {
  if (grAppData.oshMonthly && grAppData.oshMonthly[monthKey]) {
    let m = JSON.parse(JSON.stringify(grAppData.oshMonthly[monthKey]));
    let r = Number(m.kpis?.rectifiedFindings || 0);
    let p = Number(m.kpis?.pendingFindings || 0);
    m.kpis.totalFindings = r + p;
    return m;
  }
  let reps = (grAppData.oshDaily || []).filter(r => normalizeYearMonth(r.date) === monthKey);
  let pend = [], rect = [];
  reps.forEach(r => {
    (r.findings || []).forEach(f => {
      let txt = `${f.category}: ${f.desc} (${f.location})`;
      if (f.status === 'مغلق') rect.push({ text: txt, dept: f.dept });
      else pend.push({ text: txt, dept: f.dept });
    });
  });
  return {
    kpis: { totalFindings: pend.length + rect.length, rectifiedFindings: rect.length, pendingFindings: pend.length, incidents: 0, workInjuries: 0, meetings: 0 },
    prevKpis: {}, pendingList: pend, rectifiedList: rect, accidentsText: 'لا يوجد', occurrencesText: 'لا يوجد', meetingsText: '-', periodicText: '-', injuriesText: 'لا يوجد'
  };
}

function resolveEnvMonthly(monthKey) {
  if (grAppData.envMonthly && grAppData.envMonthly[monthKey]) {
    let m = JSON.parse(JSON.stringify(grAppData.envMonthly[monthKey]));
    let p = Number(m.kpis?.pendingEnv || 0);
    let r = Number(m.kpis?.rectifiedEnv || 0);
    m.kpis.totalEnv = p + r;
    return m;
  }
  let reps = (grAppData.envDaily || []).filter(r => normalizeYearMonth(r.date) === monthKey);
  let obs = [], doneCnt = 0, pendCnt = 0;
  reps.forEach(r => {
    (r.findings || []).forEach(f => {
      let isDone = (f.status === 'تم' || f.status === 'مغلق');
      if (isDone) doneCnt++; else pendCnt++;
      obs.push({ desc: f.desc, location: f.location, category: f.category, dept: f.dept, date: r.date, action: `${f.paCode ? '[' + f.paCode + '] ' : ''}${f.action}`, status: isDone ? 'تم' : 'معلق' });
    });
  });
  return {
    kpis: { pendingEnv: pendCnt, rectifiedEnv: doneCnt, totalEnv: pendCnt + doneCnt, meetingsEnv: 0 },
    prevKpis: {}, observations: obs, accidentsText: 'لا يوجد', fenceText: 'تم المرور الدوري وتنظيف الأسوار وسد الفتحات.', externalText: 'تم المرور الشهري على مناطق الجذب الخارجية.', pestEval: '78.0%'
  };
}

async function generateConsolidatedMonthlyReport() {
  const monthInp = document.getElementById('grMonth');
  if (monthInp && !monthInp.value) {
    monthInp.value = new Date().toISOString().slice(0, 7);
  }
  const mStr = monthInp?.value || new Date().toISOString().slice(0, 7);

  loadLocalCachesForGr();
  const outBox = document.getElementById('printable-general-report');
  if (outBox) {
    outBox.style.display = 'block';
    outBox.innerHTML = '<div style="background:#fff;padding:30px;text-align:center;border-radius:10px;border:1.5px solid #003366;font-weight:bold;color:#003366;font-size:15px;"><i class="fa-solid fa-spinner fa-spin" style="font-size:24px;margin-bottom:10px;"></i><br>جاري تجميع وإصدار التقرير الشهري المجمع...</div>';
  }

  const btn = document.getElementById('genGrBtn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تجميع ومراجعة بيانات الإدارات الأربع...'; }

  await fetchLiveAllDataForGr();
  loadLocalCachesForGr();

  const pmStr = getPrevMonthStr(mStr);
  const yCur = mStr.split('-')[0], mCurInt = parseInt(mStr.split('-')[1]);
  const yPrev = pmStr.split('-')[0], mPrevInt = parseInt(pmStr.split('-')[1]);

  const spiCur = await fetchSpiForYearGr(yCur);
  const spiPrev = (yPrev === yCur) ? spiCur : await fetchSpiForYearGr(yPrev);

  if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-layer-group"></i> تجميع وإصدار التقرير الشهري المجمع'; }

  const mgrName = document.getElementById('grManagerName')?.value?.trim() || 'محمد محمد مرسي';
  const mAr = new Date(yCur, mCurInt - 1, 15).toLocaleString('ar-EG', { month: 'long', year: 'numeric' });
  const pmAr = new Date(parseInt(yPrev), mPrevInt - 1, 15).toLocaleString('ar-EG', { month: 'long', year: 'numeric' });
  const mOnlyAr = new Date(yCur, mCurInt - 1, 15).toLocaleString('ar-EG', { month: 'long' });
  const mEngName = new Date(yCur, mCurInt - 1, 15).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  // =========================================================================
  // 1. بيانات إدارة سلامة المطارات (طبق الأصل من تقرير سلامة المطارات المعتمد)
  // =========================================================================
  const lookupMovements = (ymKey, spiObj, yr, mIdx) => {
    let val = Number(spiObj?.movements?.[mIdx] || 0);
    if (!val && Array.isArray(grAppData.movements)) {
      let mRow = grAppData.movements.find(r => normalizeYearMonth(r.YearMonth) === ymKey);
      if (mRow) val = Number(mRow.Movements || 0);
    }
    if (!val && String(yr) === '2026') {
      const base2026 = { 1: 1333, 2: 1314, 3: 1620, 4: 1509, 5: 1534, 6: 1415, 7: 1571, 8: 1689, 9: 1662, 10: 1804 };
      val = base2026[mIdx] || 0;
    }
    return val;
  };

  const movCur = lookupMovements(mStr, spiCur, yCur, mCurInt);
  const movPrev = lookupMovements(pmStr, spiPrev, yPrev, mPrevInt);

  const incCurList = (grAppData.incidents || []).filter(i => normalizeYearMonth(i.Date || i.date) === mStr);
  const incPrevList = (grAppData.incidents || []).filter(i => normalizeYearMonth(i.Date || i.date) === pmStr);
  const accCur = incCurList.filter(i => String(i.Risk_Severity || '').trim() === 'Catastrophic').length;
  const accPrev = incPrevList.filter(i => String(i.Risk_Severity || '').trim() === 'Catastrophic').length;
  const occCur = incCurList.length - accCur;
  const occPrev = incPrevList.length - accPrev;

  const getUniqAirsideFindings = (monthKey) => {
    let uM = {};
    (grAppData.daily || []).forEach(r => {
      if (normalizeYearMonth(r.date) === monthKey && r.findings) {
        r.findings.forEach(f => {
          let k = ((f.category || '').trim() + '___' + (f.item || '').trim() + '___' + (f.location || '').trim()).toLowerCase();
          let st = String(f.status || f.Status || '').trim().toLowerCase();
          let nt = String(f.note || '');
          let ac = String(f.actionTaken || f.action || '');
          let cl = (st === 'مغلق' || st === 'closed' || nt.includes('تم تلافي') || ac.includes('تم تلافي'));
          if (!uM[k]) uM[k] = { ...f, closed: cl, dept: (f.responsible || 'أخرى').trim() || 'أخرى' };
          else if (cl) uM[k].closed = true;
        });
      }
    });
    let list = Object.values(uM);
    let closed = list.filter(x => x.closed).length;
    let open = list.filter(x => !x.closed).length;
    let dp = {};
    let deptStats = {};
    list.forEach(x => {
      if (!x.closed) dp[x.dept] = (dp[x.dept] || 0) + 1;
      if (!deptStats[x.dept]) deptStats[x.dept] = { open: 0, closed: 0, total: 0 };
      if (x.closed) deptStats[x.dept].closed++;
      else deptStats[x.dept].open++;
      deptStats[x.dept].total++;
    });
    return { total: open + closed, closed: closed, open: open, deptOpenMap: dp, deptStats: deptStats, list: list };
  };

  const afCur = getUniqAirsideFindings(mStr);
  const afPrev = getUniqAirsideFindings(pmStr);

  const survCur = (grAppData.surveys || []).filter(s => normalizeYearMonth(s.Date || s.date) === mStr);
  const survPrev = (grAppData.surveys || []).filter(s => normalizeYearMonth(s.Date || s.date) === pmStr);

  const lookupSafetyRep = (spiObj, yr, mIdx, itemKey) => {
    let val = Number(spiObj?.events?.[itemKey]?.[mIdx] || 0);
    if (!val && String(yr) === '2026') {
      const baseRep2026 = { 1: 1, 2: 2, 3: 2, 4: 2, 5: 2, 6: 1, 7: 5, 8: 2, 9: 5, 10: 1 };
      val = baseRep2026[mIdx] || 0;
    }
    return val;
  };
  const recRepCur = lookupSafetyRep(spiCur, yCur, mCurInt, "Number of received safety reports");
  const recRepPrev = lookupSafetyRep(spiPrev, yPrev, mPrevInt, "Number of received safety reports");
  const clsRepCur = lookupSafetyRep(spiCur, yCur, mCurInt, "Number of closed safety reports");
  const clsRepPrev = lookupSafetyRep(spiPrev, yPrev, mPrevInt, "Number of closed safety reports");

  // بيانات FOD للشهر الحالي والشهر السابق
  const fodCurRows = (grAppData.fod || []).filter(f => normalizeYearMonth(f.Date || f.date) === mStr);
  let fodTotPlastic = 0, fodTotMetal = 0;
  let grFodLabels = [], grFodPlasticArr = [], grFodMetalArr = [];
  const fodTableRowsHtml = FOD_LOCATIONS_GR.map(loc => {
    let matching = fodCurRows.filter(f => String(f.Location || f.location || '').trim().toLowerCase() === loc.loc.toLowerCase());
    let p = matching.reduce((acc, r) => acc + (parseFloat(r.Plastic || r.plastic || 0) || 0), 0);
    let m = matching.reduce((acc, r) => acc + (parseFloat(r.Metal || r.metal || 0) || 0), 0);
    fodTotPlastic += p; fodTotMetal += m;
    grFodLabels.push(loc.loc);
    grFodPlasticArr.push(Number(p.toFixed(3)));
    grFodMetalArr.push(Number(m.toFixed(3)));
    let dStr = matching.length > 0 ? normalizeDateStr(matching[matching.length - 1].Date || matching[matching.length - 1].date) : '---';
    return `<tr><td style="padding:7px;" dir="ltr">${dStr}</td><td style="padding:7px;text-align:left;font-weight:bold;">${loc.loc}</td><td style="padding:7px;">${loc.area}</td><td style="padding:7px;">${p > 0 ? p.toFixed(3) + ' kg' : '---'}</td><td style="padding:7px;">${m > 0 ? m.toFixed(3) + ' kg' : '---'}</td><td style="padding:7px;font-weight:bold;">${(p + m) > 0 ? (p + m).toFixed(3) + ' kg' : '---'}</td></tr>`;
  }).join('');
  const fodCur = fodTotPlastic + fodTotMetal;

  let fodPrev = 0;
  (grAppData.fod || []).forEach(f => {
    if (normalizeYearMonth(f.Date || f.date) === pmStr) {
      fodPrev += ((parseFloat(f.Plastic || f.plastic || 0) || 0) + (parseFloat(f.Metal || f.metal || 0) || 0));
    }
  });

  // =========================================================================
  // 2. بيانات الحماية المدنية (الترتيب الثاني بعد سلامة المطارات)
  // =========================================================================
  const cdCur = resolveCdMonthly(mStr);
  const cdPrev = grAppData.cdMonthly[pmStr] ? resolveCdMonthly(pmStr) : (Object.keys(cdCur.prevKpis || {}).length ? { kpis: cdCur.prevKpis } : resolveCdMonthly(pmStr));

  // =========================================================================
  // 3. بيانات السلامة والصحة المهنية (الترتيب الثالث)
  // =========================================================================
  const oshCur = resolveOshMonthly(mStr);
  const oshPrev = grAppData.oshMonthly[pmStr] ? resolveOshMonthly(pmStr) : (Object.keys(oshCur.prevKpis || {}).length ? { kpis: oshCur.prevKpis } : resolveOshMonthly(pmStr));

  // =========================================================================
  // 4. بيانات البيئة والحياة البرية (الترتيب الرابع)
  // =========================================================================
  const envCur = resolveEnvMonthly(mStr);
  const envPrev = grAppData.envMonthly[pmStr] ? resolveEnvMonthly(pmStr) : (Object.keys(envCur.prevKpis || {}).length ? { kpis: envCur.prevKpis } : resolveEnvMonthly(pmStr));

  // =========================================================================
  // 5. الملاحظات العامة والأنشطة المشتركة على الإدارة العامة ككل
  // =========================================================================
  const genAuditsPrev = Number(document.getElementById('grGenAuditsPrev')?.value || 0);
  const genAuditsCur = Number(document.getElementById('grGenAuditsCur')?.value || 0);
  const genCoursesPrev = Number(document.getElementById('grGenCoursesPrev')?.value || 0);
  const genCoursesCur = Number(document.getElementById('grGenCoursesCur')?.value || 0);
  const genMeetingsPrev = Number(document.getElementById('grGenMeetingsPrev')?.value || 0);
  const genMeetingsCur = Number(document.getElementById('grGenMeetingsCur')?.value || 0);
  const genNotesText = document.getElementById('grGenNotesText')?.value?.trim() || '';

  // التوصيات الختامية
  let recs = [];
  document.querySelectorAll('#gr-recommendations-box .gr-rec-inp').forEach(inp => { if (inp.value.trim()) recs.push(inp.value.trim()); });

  // =========================================================================
  // بناء صفحات التقرير
  // =========================================================================

  // الصفحة 1: الغلاف
  const pageCover = `
    <div class="gr-page" style="text-align:center;">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div style="margin:22px auto;">
        <img src="report cover.jpg" onerror="this.onerror=null;this.src='Gemini_Generated_Image_vgja40vgja.jpg.jpg';" style="width:100%;max-width:650px;max-height:360px;object-fit:contain;border-radius:10px;border:1px solid #ddd;">
      </div>
      <h1 style="color:#003366;font-size:24px;font-weight:900;margin:15px 0 8px 0;">التقرير الشهري لإدارة السلامة والمطابقة</h1>
      <div style="display:inline-block;background:#003366;color:#fff;padding:8px 36px;border-radius:25px;font-size:16px;font-weight:bold;margin-bottom:22px;">( ${mOnlyAr} ${yCur} — ${mEngName} )</div>
      <div style="text-align:left;padding-left:30px;margin:18px 0;">
        <div style="font-size:14px;color:#555;font-weight:bold;">مدير إدارة السلامة والمطابقة</div>
        <div style="font-size:18px;color:#003366;font-weight:900;">${mgrName}</div>
      </div>
      <div style="background:#f0f4f8;border-right:4px solid #003366;padding:12px 16px;text-align:right;font-size:12.5px;font-weight:bold;color:#333;border-radius:6px;margin-top:22px;">
        يعتبر هذا التقرير نتاج لتقارير تم إعدادها بواسطة رئيس كل قسم من أقسام الإدارة العامة للسلامة والمطابقة نتيجة لتقارير يومية وقاعدة بيانات متاحة للعرض التفصيلي والمناقشة.
      </div>
      </div>
      ${pageFooterBanner(1, 10)}
    </div>
  `;

  // الصفحة 2: 1. إدارة سلامة المطارات (أولاً: مؤشرات الأداء العامة 13 مؤشراً + ثانياً: الحصر التفصيلي للمخالفات والأخطار والرسوم البيانية)
  const avKpis = [
    { l: "1- عدد التحركات الجوية", p: movPrev, c: movCur, hb: true, u: "", pad: false },
    { l: "2- عدد الحوادث", p: accPrev, c: accCur, hb: false, u: "", pad: true },
    { l: "3- عدد الوقائع", p: occPrev, c: occCur, hb: false, u: "", pad: true },
    { l: "4- حالات عدم المطابقة (الإجمالي)", p: afPrev.total, c: afCur.total, hb: false, u: "", pad: true },
    { l: "5- حالات عدم المطابقة المعلقة", p: afPrev.open, c: afCur.open, hb: false, u: "", pad: true },
    { l: "6- حالات عدم المطابقة التي تم تلافيها", p: afPrev.closed, c: afCur.closed, hb: true, u: "", pad: true },
    { l: "7- استبيان الطيارين", p: survPrev.length, c: survCur.length, hb: true, u: "", pad: true },
    { l: "8- الاجتماعات", p: genMeetingsPrev, c: genMeetingsCur, hb: true, u: "", pad: true },
    { l: "9- تفتيشات السلامة", p: genAuditsPrev, c: genAuditsCur, hb: true, u: "", pad: true },
    { l: "10- دورات التوعية", p: genCoursesPrev, c: genCoursesCur, hb: true, u: "", pad: true },
    { l: "11- تقارير السلامة المستلمة (Received Safety Reports)", p: recRepPrev, c: recRepCur, hb: true, u: "", pad: true },
    { l: "12- تقارير السلامة المغلقة (Closed Safety Reports)", p: clsRepPrev, c: clsRepCur, hb: true, u: "", pad: true },
    { l: "13- كمية F.O.D الناتجة من الصناديق الموزعة بمواقف انتظار الطائرات", p: fodPrev, c: fodCur, hb: false, u: "KG", isF: true, pad: false }
  ];

  const avKpiRowsHtml = avKpis.map(i => {
    let pDisp = i.isF ? i.p.toFixed(3) + " KG" : (i.pad ? String(i.p).padStart(2, '0') : i.p.toLocaleString());
    let cDisp = i.isF ? i.c.toFixed(3) + " KG" : (i.pad ? String(i.c).padStart(2, '0') : i.c.toLocaleString());
    let trend = formatGrTrendBadge(i.c, i.p, i.hb, i.u, i.pad);
    return `<tr><td style="text-align:right !important;font-weight:bold;padding-right:12px !important;">${i.l}</td><td dir="ltr" style="white-space:nowrap;">${pDisp}</td><td dir="ltr" style="font-weight:bold;background:#f9fbfd;white-space:nowrap;">${cDisp}</td><td style="white-space:nowrap;">${trend}</td></tr>`;
  }).join('');

  const grFindingsRowsHtml = afCur.list.length === 0
    ? '<tr><td colspan="6" style="padding:8px;color:#28a745;font-weight:bold;">لا توجد حالات عدم مطابقة مسجلة خلال الشهر (سليم 100%).</td></tr>'
    : afCur.list.map((f, idx) => {
        let cleanNote = String(f.note || '').replace(/الملاحظة:\s*/g, '').replace(/\s*-\s*الإجراء:.*$/g, '').trim();
        let descDisp = cleanNote && cleanNote !== f.item ? `${f.item} — (${cleanNote})` : f.item;
        let cleanAct = String(f.action || '').replace(/\[تم تلافي الملحوظة.*?\]/g, '').trim() || (f.closed ? 'تم التلافي والإغلاق' : 'قيد المتابعة');
        return `<tr>
          <td style="font-weight:bold;">0${idx + 1}</td>
          <td style="text-align:right;font-weight:bold;">${descDisp}</td>
          <td>${f.location || '-'}</td>
          <td><b>${f.dept}</b></td>
          <td style="text-align:right;">${cleanAct}</td>
          <td><span style="background:${f.closed ? '#28a745' : '#dc3545'};color:#fff;padding:1px 7px;border-radius:10px;font-weight:bold;font-size:9px;">${f.closed ? 'تم ✔' : 'معلق'}</span></td>
        </tr>`;
      }).join('');

  const pageAv1 = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <p style="font-weight:bold;color:#003366;margin-bottom:6px;font-size:11.5px;">أتشرف بالعرض على سيادتكم أهم مؤشرات الأداء لكل قسم بالإدارة كالتالي:</p>
      <div class="gr-hdr-banner"><span>1. إدارة سلامة المطارات — أولاً: مؤشرات الأداء العامة لمنطقة التحركات الجوية</span><span>Airport Safety Department</span></div>
      <table class="gr-tbl" style="font-size:9.5px;margin-bottom:10px;">
        <thead><tr><th style="width:46%;text-align:right !important;padding-right:12px !important;">البيان</th><th style="width:17%;">${pmAr}</th><th style="width:17%;">${mAr}</th><th style="width:20%;">الفرق والاتجاه</th></tr></thead>
        <tbody>${avKpiRowsHtml}</tbody>
      </table>

      <div class="gr-sub-banner">ثانياً: الحصر التفصيلي للمخالفات والأخطار والوقائع (رسوم بيانية وجدول الحصر)</div>
      <div style="background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;text-align:center;margin-bottom:8px;">
        <h5 style="color:#003366;margin:0 0 4px 0;font-size:10.5px;font-weight:900;">المخاطر (حصر تفصيلي لكل بند: معلق / تم / الإجمالي)</h5>
        <div style="height:145px;"><canvas id="grAvHazardsChart"></canvas></div>
      </div>

      <div style="display:flex;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
        <div style="flex:1.25;min-width:250px;background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;text-align:center;">
          <h5 style="color:#003366;margin:0 0 4px 0;font-size:10px;font-weight:900;">المخاطر طبقاً للإدارة / الجهة (معلق / تم / الإجمالي)</h5>
          <div style="height:135px;"><canvas id="grAvChart1"></canvas></div>
        </div>
        <div style="flex:0.75;min-width:220px;background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;text-align:center;">
          <h5 style="color:#003366;margin:0 0 4px 0;font-size:10px;font-weight:900;">تصنيف الوقائع والحوادث المسجلة</h5>
          <div style="height:135px;"><canvas id="grAvChart2"></canvas></div>
        </div>
      </div>

      <table class="gr-tbl" style="font-size:9px;margin-bottom:4px;">
        <thead><tr><th style="width:5%;">م</th><th style="width:37%;">وصف الخطر / عدم المطابقة</th><th style="width:14%;">المكان</th><th style="width:16%;">الإدارة / الجهة</th><th style="width:18%;">الإجراء التصحيحي</th><th style="width:10%;">الحالة</th></tr></thead>
        <tbody>${grFindingsRowsHtml}</tbody>
      </table>
      </div>
      ${pageFooterBanner(2, 10)}
    </div>
  `;

  // الصفحة 3: إدارة سلامة المطارات (ثالثاً: مؤشرات السلامة التشغيلية وحركة الطائرات التراكمي YTD)
  const pageAv2 = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner"><span>1. إدارة سلامة المطارات — ثالثاً: مؤشرات السلامة التشغيلية وحركة الطائرات (YTD)</span><span>تراكمي حتى ${mAr}</span></div>
      <div style="background:#fafafa;border:1px solid #ddd;padding:10px;border-radius:6px;margin-bottom:14px;">
        <h5 style="color:#003366;margin:0 0 6px 0;font-size:11.5px;text-align:center;">منحنى حركة الطائرات التراكمي (${yCur}) حتى شهر ${mAr}</h5>
        <div style="height:185px;"><canvas id="grAvSpiTrendChart"></canvas></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
        <div style="background:#fafafa;border:1px solid #ddd;padding:8px;border-radius:6px;text-align:center;">
          <h6 style="color:#003366;margin:0 0 6px 0;font-size:10px;font-weight:bold;">توزيع المؤشرات حسب التصنيف</h6>
          <div style="height:165px;"><canvas id="grAvSpiCatChart"></canvas></div>
        </div>
        <div style="background:#fafafa;border:1px solid #ddd;padding:8px;border-radius:6px;text-align:center;">
          <h6 style="color:#003366;margin:0 0 6px 0;font-size:10px;font-weight:bold;">مؤشرات الممرات والساحة</h6>
          <div style="height:165px;"><canvas id="grAvSpiApronChart"></canvas></div>
        </div>
        <div style="background:#fafafa;border:1px solid #ddd;padding:8px;border-radius:6px;text-align:center;">
          <h6 style="color:#003366;margin:0 0 6px 0;font-size:10px;font-weight:bold;">المهبط، الحياة البرية والأجسام الغريبة</h6>
          <div style="height:165px;"><canvas id="grAvSpiWfChart"></canvas></div>
        </div>
        <div style="background:#fafafa;border:1px solid #ddd;padding:8px;border-radius:6px;text-align:center;">
          <h6 style="color:#003366;margin:0 0 6px 0;font-size:10px;font-weight:bold;">تقارير السلامة المستلمة والمغلقة (YTD)</h6>
          <div style="height:165px;"><canvas id="grAvSpiReportsChart"></canvas></div>
        </div>
      </div>
      </div>
      ${pageFooterBanner(3, 10)}
    </div>
  `;

  // الصفحة 4: إدارة سلامة المطارات (رابعاً: حصر وسجل الوقائع والحوادث المسجلة خلال الشهر — جدول موحد برأس منضبط)
  let gI = {};
  incCurList.forEach(i => { let ct = i.Characterization ? i.Characterization.split('/')[0].trim() : 'Others'; if (!gI[ct]) gI[ct] = []; gI[ct].push(i); });
  let incSectionHtml = '';
  if (Object.keys(gI).length === 0) {
    incSectionHtml = `<div style="background:#e8f5e9;border:1.5px solid #28a745;padding:30px;border-radius:8px;text-align:center;margin:25px 0;"><i class="fa-solid fa-shield-halved" style="color:#28a745;font-size:3rem;margin-bottom:10px;"></i><h3 style="color:#155724;margin:0 0 6px 0;">سجل آمن 100%</h3><p style="color:#28a745;margin:0;font-weight:bold;font-size:12px;">لم يتم تسجيل أي حوادث أو وقائع في منطقة التحركات الجوية خلال شهر ${mAr}.</p></div>`;
  } else {
    incSectionHtml += `<p style="font-weight:bold;color:#003366;margin:0 0 8px 0;font-size:11.5px;text-align:right;">تم حصر عدد ( ${String(incCurList.length).padStart(2, '0')} ) وقائع كالتالي:</p>`;
    incSectionHtml += `<table class="gr-tbl" dir="rtl" style="direction:rtl;margin-bottom:12px;"><thead><tr><th style="width:7%;">مسلسل</th><th style="width:50%;">تصنيف الواقعة (الوصف والإجراء المتخذ)</th><th style="width:13%;">التاريخ</th><th style="width:21%;">الإدارة / الجهة المسئولة</th><th style="width:9%;">الإجمالي</th></tr></thead><tbody>`;
    let cIdx = 1;
    for (let ct in gI) {
      let grpCount = String(gI[ct].length).padStart(2, '0');
      incSectionHtml += `<tr style="background:#e6eef7;"><td colspan="4" style="background:#e6eef7;color:#003366;font-weight:900;padding:7px 12px;text-align:left !important;direction:ltr;font-size:11px;border:1px solid #b0c4de;">${cIdx}- ${escModHtml(ct)}</td><td style="background:#e6eef7;color:#003366;font-weight:900;text-align:center !important;font-size:11.5px;border:1px solid #b0c4de;" dir="ltr">${grpCount}</td></tr>`;
      gI[ct].forEach((i, x) => {
        let dt = normalizeDateStr(i.Date);
        let ds = i.Description ? escModHtml(i.Description).replace(/\n/g, '<br>') : '-';
        let ac = i.Action_Taken ? escModHtml(i.Action_Taken).replace(/\n/g, '<br>') : '-';
        let dsDir = /[\u0600-\u06FF]/.test(ds) ? 'direction:rtl;text-align:right !important;' : 'direction:ltr;text-align:left !important;';
        let acDir = /[\u0600-\u06FF]/.test(ac) ? 'direction:rtl;text-align:right !important;' : 'direction:ltr;text-align:left !important;';
        let fInfo = `<b>Airline:</b> ${escModHtml(i.CAR || '-')}<br><b>Local Agent:</b> ${escModHtml(i.Equipment_Owned || '-')}<br><b>FLT NO:</b> ${escModHtml(i.Flight_No || '-')}<br><b>REG:</b> ${escModHtml(i.REG || '-')}`;
        let totalCell = x === 0 ? `<td rowspan="${gI[ct].length}" style="text-align:center !important;vertical-align:middle;font-weight:900;color:#003366;background:#f9fbfd;font-size:11px;" dir="ltr">${grpCount}</td>` : '';
        incSectionHtml += `<tr><td style="font-weight:bold;vertical-align:middle;" dir="ltr">0${x + 1}</td><td style="padding:7px 9px;vertical-align:middle;"><div style="text-align:center;margin-bottom:3px;"><strong style="color:#003366;text-decoration:underline;font-size:10px;">الوصف / Description</strong></div><div style="${dsDir} margin-bottom:8px;line-height:1.45;font-size:9.5px;">${ds}</div><div style="text-align:center;margin-bottom:3px;"><strong style="color:#28a745;text-decoration:underline;font-size:10px;">الإجراء المتخذ / Action Taken</strong></div><div style="${acDir} line-height:1.45;font-size:9.5px;color:#155724;">${ac}</div></td><td style="font-weight:bold;vertical-align:middle;white-space:nowrap;" dir="ltr">${escModHtml(dt)}</td><td style="text-align:left !important;direction:ltr;vertical-align:middle;line-height:1.55;font-size:9.5px;padding:6px 8px;">${fInfo}</td>${totalCell}</tr>`;
      });
      cIdx++;
    }
    incSectionHtml += `</tbody></table>`;
  }

  const pageAv3 = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner"><span>1. إدارة سلامة المطارات — رابعاً: حصر وسجل الوقائع والحوادث المسجلة خلال الشهر</span><span>إجمالي الوقائع: ${String(incCurList.length).padStart(2, '0')}</span></div>
      ${incSectionHtml}
      </div>
      ${pageFooterBanner(4, 10)}
    </div>
  `;

  // الصفحة 5: إدارة سلامة المطارات (خامساً: استبيان الطيارين Pilot Safety Surveys)
  let mS = { "Excellent": {}, "Good": {}, "Poor": {}, "N/A": {}, "Blank": {} };
  CRITERIA_LIST_GR.forEach(c => { mS["Excellent"][c] = 0; mS["Good"][c] = 0; mS["Poor"][c] = 0; mS["N/A"][c] = 0; mS["Blank"][c] = 0; });
  let aC = {}, eTC = { "Excellent": 0, "Good": 0, "Poor": 0, "N/A": 0, "Blank": 0 }, cL = [];
  survCur.forEach(s => {
    if (s.CAR) aC[s.CAR] = (aC[s.CAR] || 0) + 1;
    CRITERIA_LIST_GR.forEach(c => { let v = s[c] || "Blank"; if (mS[v]) mS[v][c]++; if (eTC[v] !== undefined) eTC[v]++; });
    if (s.Captain_Comments && String(s.Captain_Comments).trim() !== "") cL.push(s);
  });

  let mH = `<table class="gr-tbl" style="direction:ltr;text-align:center;font-size:8px;margin-bottom:8px;"><thead><tr><th style="text-align:left;width:40%;">Evaluation Criteria</th><th style="background:#28a745;width:12%;">Excellent</th><th style="background:#ffc107;color:#000;width:12%;">Good</th><th style="background:#dc3545;width:12%;">Poor</th><th style="background:#6c757d;width:12%;">N/A</th><th style="background:#1a2a6c;width:12%;">Blank</th></tr></thead><tbody>`;
  CRITERIA_LIST_GR.forEach(c => {
    mH += `<tr><td style="padding:1.8px 5px;text-align:left;font-weight:bold;background:#fbfbfb;">${c}</td><td style="padding:1.8px;color:${mS["Excellent"][c] > 0 ? '#28a745' : '#bbb'};font-weight:bold;">${mS["Excellent"][c] || 0}</td><td style="padding:1.8px;color:${mS["Good"][c] > 0 ? '#ffc107' : '#bbb'};font-weight:bold;">${mS["Good"][c] || 0}</td><td style="padding:1.8px;color:${mS["Poor"][c] > 0 ? '#dc3545' : '#bbb'};font-weight:bold;">${mS["Poor"][c] || 0}</td><td style="padding:1.8px;color:#777;">${mS["N/A"][c] || 0}</td><td style="padding:1.8px;color:#777;">${mS["Blank"][c] || 0}</td></tr>`;
  });
  mH += `</tbody></table>`;

  let cH = `<div style="direction:ltr;text-align:left;"><div style="font-weight:900;font-style:italic;color:#003366;font-size:10.5px;margin-bottom:4px;">Total of survey been held on ${mEngName} are ${survCur.length}</div><h5 style="color:#003366;margin:4px 0;font-size:10.5px;">Captain Comments & Observations:</h5><table class="gr-tbl" style="direction:ltr;text-align:left;font-size:8.5px;"><thead><tr><th style="width:15%;">Airline NAME</th><th style="width:11%;">FLTNO</th><th style="width:11%;">Type</th><th style="width:17%;">Date & Time</th><th style="width:11%;">REG</th><th style="width:35%;">Captain Comments</th></tr></thead><tbody>`;
  if (cL.length === 0) cH += `<tr><td colspan="6" style="padding:6px;text-align:center;color:#777;">No comments recorded for this month.</td></tr>`;
  else cL.forEach(s => {
    let cmt = s.Captain_Comments || '-';
    let cmtDir = /[\u0600-\u06FF]/.test(cmt) ? 'direction:rtl;text-align:right;' : 'direction:ltr;text-align:left;';
    let dPart = normalizeDateStr(s.Date);
    let tPart = s.Time ? String(s.Time).trim() : '';
    if (tPart.includes('T')) {
      let dtObj = new Date(tPart);
      tPart = !isNaN(dtObj.getTime()) ? dtObj.toISOString().substring(11, 16) : '';
    }
    let dtDisp = tPart ? `${dPart} ${tPart.substring(0, 5)}` : dPart;
    cH += `<tr><td style="font-weight:bold;">${s.CAR || '-'}</td><td>${s.Flight_NO || '-'}</td><td>${s.TYPE || '-'}</td><td dir="ltr">${dtDisp}</td><td>${s.REG || '-'}</td><td style="${cmtDir}">${cmt}</td></tr>`;
  });
  cH += `</tbody></table></div>`;

  const pageAv4 = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner"><span>1. إدارة سلامة المطارات — خامساً: استبيان الطيارين (Pilot Safety Surveys)</span><span>إجمالي الاستبيانات: ${survCur.length}</span></div>
      <div style="display:flex;gap:14px;margin-bottom:10px;flex-wrap:wrap;">
        <div style="flex:1;min-width:260px;background:#fafafa;border:1px solid #ddd;padding:8px;border-radius:6px;text-align:center;"><h5 style="color:#003366;margin:0 0 6px 0;font-size:11px;">مشاركات شركات الطيران</h5><div style="height:135px;"><canvas id="grAvSurveyAirChart"></canvas></div></div>
        <div style="flex:1;min-width:260px;background:#fafafa;border:1px solid #ddd;padding:8px;border-radius:6px;text-align:center;"><h5 style="color:#003366;margin:0 0 6px 0;font-size:11px;">توزيع التقييم العام للخدمات</h5><div style="height:135px;"><canvas id="grAvSurveyEvalChart"></canvas></div></div>
      </div>
      <div style="text-align:center;margin-bottom:6px;"><h5 style="color:#003366;margin:0;font-size:11.5px;font-weight:bold;">مصفوفة تقييم بنود السلامة (Safety Evaluation Matrix)</h5></div>
      ${mH}${cH}
      </div>
      ${pageFooterBanner(5, 10)}
    </div>
  `;

  // الصفحة 6: إدارة سلامة المطارات (سادساً: حصر وتصنيف الأجسام الغريبة F.O.D Collected)
  const pageAv5 = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner"><span>1. إدارة سلامة المطارات — سادساً: حصر وتصنيف الأجسام الغريبة (F.O.D Collected)</span><span>شهر ${mAr}</span></div>
      <table class="gr-tbl" style="direction:ltr;text-align:center;font-size:10px;">
        <thead>
          <tr><th rowspan="2" style="width:15%;">Date</th><th rowspan="2" style="width:32%;text-align:left;">Location</th><th rowspan="2" style="width:15%;">Area</th><th colspan="2" style="width:24%;">FOD Quantity</th><th rowspan="2" style="width:14%;">Total</th></tr>
          <tr><th>Plastic (kg)</th><th>Metal (kg)</th></tr>
        </thead>
        <tbody>
          ${fodTableRowsHtml}
          <tr style="background:#f0f4f8;font-weight:bold;"><td colspan="3" style="text-align:center;padding:9px;">Total</td><td style="padding:9px;color:#003366;">${fodTotPlastic.toFixed(3)} kg</td><td style="padding:9px;color:#003366;">${fodTotMetal.toFixed(3)} kg</td><td style="padding:9px;color:#28a745;font-size:12px;">${fodCur.toFixed(3)} kg</td></tr>
        </tbody>
      </table>



      </div>
      ${pageFooterBanner(6, 10)}
    </div>
  `;

  // =========================================================================
  // الصفحة 7: 2. قسم سلامة الحماية المدنية (الترتيب الثاني بعد سلامة المطارات)
  // =========================================================================
  const cdKpiRows = [
    { l: "التدريبات وفقاً للخطة المخططة", p: Number(cdPrev.kpis?.drills || 0), c: Number(cdCur.kpis?.drills || 0), hb: true },
    { l: "الأعطال والملاحظات التي تم تسجيلها بسيارات الإطفاء", p: Number(cdPrev.kpis?.truckDefects || 0), c: Number(cdCur.kpis?.truckDefects || 0), hb: false },
    { l: "حالات عدم المطابقة لمعدات الإنقاذ والإطفاء المحملة داخل السيارات", p: Number(cdPrev.kpis?.equipDefects || 0), c: Number(cdCur.kpis?.equipDefects || 0), hb: false },
    { l: "حالات عدم المطابقة لمهمات الوقاية الشخصية", p: Number(cdPrev.kpis?.ppeDefects || 0), c: Number(cdCur.kpis?.ppeDefects || 0), hb: false },
    { l: "حالات عدم المطابقة لتجهيزات غرفة عمليات الاتصالات", p: Number(cdPrev.kpis?.commDefects || 0), c: Number(cdCur.kpis?.commDefects || 0), hb: false },
    { l: "حالات عدم المطابقة لتجهيزات مبنى وحدة الإطفاء والإنقاذ", p: Number(cdPrev.kpis?.bldgDefects || 0), c: Number(cdCur.kpis?.bldgDefects || 0), hb: false },
    { l: "إجمالي حالات عدم المطابقة المعلقة", p: Number(cdPrev.kpis?.pendingTotal || 0), c: Number(cdCur.kpis?.pendingTotal || 0), hb: false },
    { l: "حالات عدم المطابقة التي تم تلافيها", p: Number(cdPrev.kpis?.rectifiedTotal || 0), c: Number(cdCur.kpis?.rectifiedTotal || 0), hb: true },
    { l: "حالة المطابقة للمخزون الاستراتيجي", p: cdPrev.kpis?.stockStatus || 'مطابق', c: cdCur.kpis?.stockStatus || 'مطابق', isText: true }
  ].map(r => {
    if (r.isText) {
      let badge = '';
      if (r.p === r.c) badge = `<span style="color:#0d6efd;font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">00 <i class="fa-solid fa-arrow-right"></i></span>`;
      else if (r.c === 'مطابق') badge = `<span style="color:#28a745;font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">${r.c} <i class="fa-solid fa-arrow-up"></i></span>`;
      else badge = `<span style="color:#dc3545;font-weight:bold;direction:ltr;display:inline-flex;align-items:center;gap:5px;">${r.c} <i class="fa-solid fa-arrow-down"></i></span>`;
      return `<tr><td style="text-align:right !important;font-weight:bold;padding-right:12px !important;">${r.l}</td><td>${r.p}</td><td style="font-weight:bold;background:#f9fbfd;">${r.c}</td><td>${badge}</td></tr>`;
    }
    return `<tr><td style="text-align:right !important;font-weight:bold;padding-right:12px !important;">${r.l}</td><td style="white-space:nowrap;">${String(r.p).padStart(2,'0')}</td><td style="font-weight:bold;background:#f9fbfd;white-space:nowrap;">${String(r.c).padStart(2,'0')}</td><td style="white-space:nowrap;">${formatGrTrendBadge(r.c, r.p, r.hb, "", true)}</td></tr>`;
  }).join('');

  const pageCd = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner" style="background:#dc3545;"><span>2. قسم سلامة الحماية المدنية</span><span>Civil Defense & ARFF</span></div>
      <table class="gr-tbl">
        <thead><tr><th style="text-align:right !important;width:48%;padding-right:12px !important;">البيان (الشهر السابق / الحالي)</th><th style="width:16%;">${pmAr}</th><th style="width:16%;">${mAr}</th><th style="width:20%;">الفرق والاتجاه</th></tr></thead>
        <tbody>${cdKpiRows}</tbody>
      </table>
      <div style="height:175px;background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;margin-bottom:12px;"><canvas id="grCdCompareChart"></canvas></div>
      <div style="font-weight:bold;color:#dc3545;margin-bottom:5px;font-size:11.5px;">حالات عدم المطابقة والملاحظات المعلقة:</div>
      <table class="gr-tbl">
        <thead><tr><th style="width:8%;">م</th><th>الملاحظات المعلقة</th><th style="width:25%;">الإدارة المعنية</th></tr></thead>
        <tbody>${(cdCur.pendingObs || []).length ? cdCur.pendingObs.map((x, i) => `<tr><td>${i+1}</td><td style="text-align:right;">${x.text}</td><td><b>${x.dept}</b></td></tr>`).join('') : '<tr><td colspan="3">لا يوجد</td></tr>'}</tbody>
      </table>
      <div style="font-weight:bold;color:#003366;margin-bottom:4px;font-size:11.5px;">التدريبات المنفذة خلال الشهر:</div>
      <ol style="line-height:1.6;font-size:11px;margin:0;">${(cdCur.trainings || []).length ? cdCur.trainings.map(t => `<li>${t}</li>`).join('') : '<li>لا يوجد</li>'}</ol>
      </div>
      ${pageFooterBanner(7, 10)}
    </div>
  `;

  // =========================================================================
  // الصفحة 8: 3. قسم السلامة والصحة المهنية (الترتيب الثالث)
  // =========================================================================
  const oshTotalPrev = Number(oshPrev.kpis?.rectifiedFindings || 0) + Number(oshPrev.kpis?.pendingFindings || 0);
  const oshTotalCur = Number(oshCur.kpis?.rectifiedFindings || 0) + Number(oshCur.kpis?.pendingFindings || 0);

  const oshKpiRows = [
    { l: "حالات عدم المطابقة (الإجمالي)", p: oshTotalPrev, c: oshTotalCur, hb: false },
    { l: "حالات عدم المطابقة التي تم تلافيها", p: Number(oshPrev.kpis?.rectifiedFindings || 0), c: Number(oshCur.kpis?.rectifiedFindings || 0), hb: true },
    { l: "حالات عدم المطابقة المعلقة", p: Number(oshPrev.kpis?.pendingFindings || 0), c: Number(oshCur.kpis?.pendingFindings || 0), hb: false },
    { l: "الوقائع", p: Number(oshPrev.kpis?.incidents || 0), c: Number(oshCur.kpis?.incidents || 0), hb: false },
    { l: "إصابات العمل", p: Number(oshPrev.kpis?.workInjuries || 0), c: Number(oshCur.kpis?.workInjuries || 0), hb: false },
    { l: "الاجتماعات", p: Number(oshPrev.kpis?.meetings || 0), c: Number(oshCur.kpis?.meetings || 0), hb: true }
  ].map(r => `<tr><td style="text-align:right !important;font-weight:bold;padding-right:12px !important;">${r.l}</td><td>${String(r.p).padStart(2,'0')}</td><td style="font-weight:bold;background:#f9fbfd;">${String(r.c).padStart(2,'0')}</td><td>${formatGrTrendBadge(r.c, r.p, r.hb, "", true)}</td></tr>`).join('');

  const pageOsh = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner" style="background:#fd7e14;"><span>3. قسم السلامة والصحة المهنية</span><span>Occupational Safety & Health</span></div>
      <table class="gr-tbl">
        <thead><tr><th style="text-align:right !important;width:48%;padding-right:12px !important;">البيان (الشهر السابق / الحالي)</th><th style="width:16%;">${pmAr}</th><th style="width:16%;">${mAr}</th><th style="width:20%;">الفرق والاتجاه</th></tr></thead>
        <tbody>${oshKpiRows}</tbody>
      </table>
      <div style="height:175px;background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;margin-bottom:12px;"><canvas id="grOshDeptChart"></canvas></div>
      <div style="font-weight:bold;color:#dc3545;margin-bottom:4px;font-size:11.5px;">حالات عدم المطابقة (المخاطر) المعلقة:</div>
      <ol style="line-height:1.6;font-size:11px;margin-bottom:8px;">${(oshCur.pendingList || []).length ? oshCur.pendingList.map(x => `<li>${x.text} <b>(${x.dept})</b></li>`).join('') : '<li>لا يوجد</li>'}</ol>
      <div style="font-weight:bold;color:#28a745;margin-bottom:4px;font-size:11.5px;">حالات عدم المطابقة (المخاطر) التي تم تلافيها:</div>
      <ol style="line-height:1.6;font-size:11px;margin-bottom:8px;">${(oshCur.rectifiedList || []).length ? oshCur.rectifiedList.map(x => `<li>${x.text} <b>(${x.dept})</b></li>`).join('') : '<li>لا يوجد</li>'}</ol>
      <div style="background:#f9fbfd;border:1px solid #ddd;padding:10px;border-radius:6px;font-size:11px;line-height:1.7;">
        <div><b>• الحوادث:</b> ${oshCur.accidentsText || 'لا يوجد'} | <b>إصابات العمل:</b> ${oshCur.injuriesText || 'لا يوجد'}</div>
        <div><b>• الوقائع:</b> ${oshCur.occurrencesText || 'لا يوجد'}</div>
        <div><b>• الاجتماعات:</b> ${oshCur.meetingsText || '-'}</div>
        <div><b>• نتائج الفحص والمرور الدوري:</b> ${oshCur.periodicText || '-'}</div>
      </div>
      </div>
      ${pageFooterBanner(8, 10)}
    </div>
  `;

  // =========================================================================
  // الصفحة 9: 4. قسم البيئة ومكافحة مخاطر الحياة البرية (الترتيب الرابع)
  // =========================================================================
  const envTotalPrev = Number(envPrev.kpis?.pendingEnv || 0) + Number(envPrev.kpis?.rectifiedEnv || 0);
  const envTotalCur = Number(envCur.kpis?.pendingEnv || 0) + Number(envCur.kpis?.rectifiedEnv || 0);

  const envKpiRows = [
    { l: "الحالات والمخاطر البيئية المعلقة", p: Number(envPrev.kpis?.pendingEnv || 0), c: Number(envCur.kpis?.pendingEnv || 0), hb: false },
    { l: "الحالات والمخاطر البيئية التي تم تلافيها", p: Number(envPrev.kpis?.rectifiedEnv || 0), c: Number(envCur.kpis?.rectifiedEnv || 0), hb: true },
    { l: "إجمالي الحالات والمخاطر البيئية", p: envTotalPrev, c: envTotalCur, hb: false },
    { l: "الاجتماعات", p: Number(envPrev.kpis?.meetingsEnv || 0), c: Number(envCur.kpis?.meetingsEnv || 0), hb: true }
  ].map(r => `<tr><td style="text-align:right !important;font-weight:bold;padding-right:12px !important;">${r.l}</td><td>${String(r.p).padStart(2,'0')}</td><td style="font-weight:bold;background:#f9fbfd;">${String(r.c).padStart(2,'0')}</td><td>${formatGrTrendBadge(r.c, r.p, r.hb, "", true)}</td></tr>`).join('');

  const pageEnv = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner" style="background:#28a745;"><span>4. قسم البيئة ومكافحة مخاطر الحياة البرية</span><span>Environment & Wildlife</span></div>
      <table class="gr-tbl">
        <thead><tr><th style="text-align:right !important;width:48%;padding-right:12px !important;">البيان (الشهر السابق / الحالي)</th><th style="width:16%;">${pmAr}</th><th style="width:16%;">${mAr}</th><th style="width:20%;">الفرق والاتجاه</th></tr></thead>
        <tbody>${envKpiRows}</tbody>
      </table>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div style="flex:1;min-width:250px;height:175px;background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;"><canvas id="grEnvDeptChart"></canvas></div>
        <div style="flex:1;min-width:250px;height:175px;background:#fafafa;border:1px solid #ddd;padding:6px;border-radius:6px;"><canvas id="grEnvCatChart"></canvas></div>
      </div>
      <div style="background:#f9fbfd;border:1px solid #ddd;padding:10px;border-radius:6px;font-size:11px;line-height:1.7;margin-bottom:10px;">
        <div><b>• الحوادث:</b> ${envCur.accidentsText || 'لا يوجد'}</div>
        <div><b>• نتائج التفتيشات البيئية:</b><br>أ- التفتيش والمرور الأسبوعي على سور السلك بمنطقة العمليات الجوية: ${envCur.fenceText || '-'}<br>ب- التفتيش والمرور الشهري على مناطق الجذب الخارجية للطيور والحياة البرية: ${envCur.externalText || '-'}</div>
        <div><b>• نتيجة تقييم أداء شركة المكافحة:</b> <b>(${envCur.pestEval || '78.0%'})</b> عن الشهر الحالي وتم إرساله لإدارة الشئون الإدارية.</div>
      </div>
      <div style="font-weight:bold;color:#003366;margin-bottom:5px;font-size:11.5px;">نتائج المرور والملاحظات التي تم رصدها:</div>
      <ol style="line-height:1.6;font-size:10.5px;margin:0;">${(envCur.observations || []).length ? envCur.observations.map(o => `<li><b>${o.desc}</b> (${o.location}) - ${o.date} — <span style="color:#003366;">الإجراء التصحيحي:</span> ${o.action} <b>[${o.status}]</b></li>`).join('') : '<li>لا توجد ملاحظات مسجلة خلال الشهر.</li>'}</ol>
      </div>
      ${pageFooterBanner(9, 10)}
    </div>
  `;

  // =========================================================================
  // الصفحة 10: 5. الملاحظات العامة على الإدارة ككل (التفتيشات ودورات التوعية) + التوصيات الختامية
  // =========================================================================
  const genKpiRows = [
    { l: "تفتيشات السلامة والمراجعات العامة (Safety Audits & Inspections)", p: genAuditsPrev, c: genAuditsCur, hb: true },
    { l: "دورات التوعية والتدريب العام (Safety Awareness & Training Courses)", p: genCoursesPrev, c: genCoursesCur, hb: true },
    { l: "الاجتماعات التنسيقية للإدارة العامة (General Department Meetings)", p: genMeetingsPrev, c: genMeetingsCur, hb: true }
  ].map(r => `<tr><td style="text-align:right !important;font-weight:bold;padding-right:12px !important;">${r.l}</td><td>${String(r.p).padStart(2,'0')}</td><td style="font-weight:bold;background:#f9fbfd;">${String(r.c).padStart(2,'0')}</td><td>${formatGrTrendBadge(r.c, r.p, r.hb, "", true)}</td></tr>`).join('');

  const pageGenAndRecs = `
    <div class="gr-page">
      ${pageHeaderBanner()}
      <div class="gr-page-body">
      <div class="gr-hdr-banner" style="background:#17a2b8;"><span>5. الملاحظات العامة والأنشطة المشتركة للإدارة العامة للسلامة والمطابقة ككل</span><span>General Department Activities</span></div>
      <table class="gr-tbl">
        <thead><tr><th style="text-align:right !important;width:48%;padding-right:12px !important;">البيان (الشهر السابق / الحالي)</th><th style="width:16%;">${pmAr}</th><th style="width:16%;">${mAr}</th><th style="width:20%;">الفرق والاتجاه</th></tr></thead>
        <tbody>${genKpiRows}</tbody>
      </table>
      ${genNotesText ? `<div style="background:#f0f8ff;border-right:4px solid #17a2b8;padding:10px 14px;border-radius:6px;font-size:11.5px;font-weight:bold;color:#003366;margin-bottom:18px;"><b>ملاحظات عامة على الإدارة:</b> ${genNotesText}</div>` : ''}

      <div class="gr-hdr-banner" style="background:#003366;margin-top:14px;"><span>6. توصيات الإدارة العامة للسلامة والمطابقة</span><span>General Department Recommendations</span></div>
      <ul style="line-height:2.0;font-size:12.5px;font-weight:bold;color:#222;margin:14px 0 28px 0;padding-right:24px;">
        ${recs.map(r => `<li>${r}</li>`).join('')}
      </ul>
      <div style="text-align:center;font-size:15px;font-weight:bold;margin:20px 0;">وتفضلوا بقبول فائق الاحترام ،،</div>
      <div style="text-align:left;padding-left:35px;margin-top:20px;">
        <div style="font-size:14px;color:#555;font-weight:bold;">مدير إدارة السلامة والمطابقة</div>
        <div style="font-size:18px;color:#003366;font-weight:900;margin-top:4px;">${mgrName}</div>
      </div>
      </div>
      ${pageFooterBanner(10, 10)}
    </div>
  `;

  const out = document.getElementById('printable-general-report');
  out.innerHTML = pageCover + pageAv1 + pageAv2 + pageAv3 + pageAv4 + pageAv5 + pageCd + pageOsh + pageEnv + pageGenAndRecs;
  out.style.display = 'block';

  // تدمير الرسوم القديمة ورسم الجديدة بأمان
  grChartInstances.forEach(c => { try { c.destroy(); } catch (e) {} });
  grChartInstances = [];
  if (typeof Chart !== 'undefined') { try {

  const intTickOpts = { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } };

  // 1. رسوم سلامة المطارات (الصفحة 2: المخاطر تفصيلي + المخاطر طبقاً للإدارة + الوقائع)
  const ctxAvHaz = document.getElementById('grAvHazardsChart')?.getContext('2d');
  if (ctxAvHaz) {
    let hazLabels = afCur.list.map(f => {
      let lbl = (f.note && String(f.note).replace(/الملاحظة:\s*/g, '').replace(/\s*-\s*الإجراء:.*$/g, '').trim()) || f.item;
      return lbl.length > 32 ? lbl.substring(0, 30) + '...' : lbl;
    });
    let hazOpen = afCur.list.map(f => f.closed ? 0 : 1);
    let hazClosed = afCur.list.map(f => f.closed ? 1 : 0);
    let hazTotal = afCur.list.map(() => 1);
    if (hazLabels.length === 0) {
      hazLabels = ['لا توجد مخاطر']; hazOpen = [0]; hazClosed = [0]; hazTotal = [0];
    } else {
      hazLabels.push('الإجمالي');
      hazOpen.push(afCur.open);
      hazClosed.push(afCur.closed);
      hazTotal.push(afCur.total);
    }
    grChartInstances.push(new Chart(ctxAvHaz, {
      type: 'bar',
      data: {
        labels: hazLabels,
        datasets: [
          { label: 'معلق', data: hazOpen, backgroundColor: '#ff0000', borderRadius: 2 },
          { label: 'تم', data: hazClosed, backgroundColor: '#00b050', borderRadius: 2 },
          { label: 'الإجمالي', data: hazTotal, backgroundColor: '#a6a6a6', borderRadius: 2 }
        ]
      },
      plugins: [grBarValueLabelPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9, weight: 'bold' } } } },
        scales: { y: { beginAtZero: true, suggestedMax: Math.max(4, afCur.total + 1), ticks: { stepSize: 1 } }, x: { ticks: { font: { size: 8, weight: 'bold' } } } }
      }
    }));
  }

  const ctxAv1 = document.getElementById('grAvChart1')?.getContext('2d');
  if (ctxAv1) {
    let dKeys = Object.keys(afCur.deptStats || {});
    let dOpen = dKeys.map(k => afCur.deptStats[k].open);
    let dClosed = dKeys.map(k => afCur.deptStats[k].closed);
    let dTotal = dKeys.map(k => afCur.deptStats[k].total);
    if (dKeys.length === 0) {
      dKeys = ['لا توجد مخالفات']; dOpen = [0]; dClosed = [0]; dTotal = [0];
    } else {
      dKeys.push('الإجمالي');
      dOpen.push(afCur.open);
      dClosed.push(afCur.closed);
      dTotal.push(afCur.total);
    }
    grChartInstances.push(new Chart(ctxAv1, {
      type: 'bar',
      data: {
        labels: dKeys,
        datasets: [
          { label: 'معلق', data: dOpen, backgroundColor: '#ff0000', borderRadius: 2 },
          { label: 'تم', data: dClosed, backgroundColor: '#00b050', borderRadius: 2 },
          { label: 'الإجمالي', data: dTotal, backgroundColor: '#a6a6a6', borderRadius: 2 }
        ]
      },
      plugins: [grBarValueLabelPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9, weight: 'bold' } } } },
        scales: { y: { beginAtZero: true, suggestedMax: Math.max(4, afCur.total + 1), ticks: { stepSize: 1 } } }
      }
    }));
  }

  let iTC = {};
  incCurList.forEach(i => { let ct = i.Characterization ? i.Characterization.split('/')[0].trim() : 'أخرى'; iTC[ct] = (iTC[ct] || 0) + 1; });
  const ctxAv2 = document.getElementById('grAvChart2')?.getContext('2d');
  if (ctxAv2) {
    const iKeys = Object.keys(iTC);
    const iVals = iKeys.length ? Object.values(iTC) : [0];
    grChartInstances.push(new Chart(ctxAv2, {
      type: 'bar',
      data: {
        labels: iKeys.length ? iKeys : ['لا توجد وقائع'],
        datasets: [{ label: 'الوقائع', data: iVals, backgroundColor: '#dc3545', borderRadius: 4 }]
      },
      plugins: [grBarValueLabelPlugin],
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, suggestedMax: Math.max(3, ...iVals) + 1, ticks: { stepSize: 1 } } } }
    }));
  }



  // 2. رسوم مؤشرات الأداء التشغيلية YTD (الصفحة 3)
  const mNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const ytdMonths = mNames.slice(0, mCurInt);
  const ytdMovData = ytdMonths.map((_, i) => lookupMovements(`${yCur}-${String(i + 1).padStart(2, '0')}`, spiCur, yCur, i + 1));

  const ctxSpiTrend = document.getElementById('grAvSpiTrendChart')?.getContext('2d');
  if (ctxSpiTrend) {
    grChartInstances.push(new Chart(ctxSpiTrend, {
      type: 'line',
      data: {
        labels: ytdMonths,
        datasets: [{ label: `Movements (${yCur})`, data: ytdMovData, borderColor: '#28a745', backgroundColor: 'rgba(40,167,69,0.12)', borderWidth: 2.5, pointBackgroundColor: '#28a745', pointBorderColor: '#fff', pointRadius: 4, tension: 0.35, fill: true }]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
    }));
  }

  const ytdCatTotals = {}, ytdItemTotals = {};
  SPI_CONFIG_GR.forEach(cO => {
    let cSum = 0;
    cO.items.forEach(itm => {
      let itmSum = 0;
      for (let m = 1; m <= mCurInt; m++) itmSum += ((spiCur?.events && spiCur.events[itm] && spiCur.events[itm][m]) ? Number(spiCur.events[itm][m]) : 0);
      ytdItemTotals[itm] = itmSum; cSum += itmSum;
    });
    ytdCatTotals[cO.category] = cSum;
  });

  const pal = ['#e74c3c', '#e67e22', '#f39c12', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6', '#34495e'];

  const ctxSpiCat = document.getElementById('grAvSpiCatChart')?.getContext('2d');
  if (ctxSpiCat) {
    let cLabels = SPI_CONFIG_GR.map(c => c.category);
    let cCounts = SPI_CONFIG_GR.map(c => ytdCatTotals[c.category] || 0);
    let hasC = cCounts.some(v => v > 0);
    grChartInstances.push(new Chart(ctxSpiCat, {
      type: 'doughnut',
      data: { labels: hasC ? cLabels : ['لا توجد وقائع مسجلة'], datasets: [{ data: hasC ? cCounts : [1], backgroundColor: hasC ? pal : ['#e0e0e0'], borderWidth: 1 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 8, font: { size: 7.5 } } } } }
    }));
  }

  const ctxSpiApron = document.getElementById('grAvSpiApronChart')?.getContext('2d');
  if (ctxSpiApron) {
    let aCat = SPI_CONFIG_GR.find(c => c.category.includes('Taxiway & Apron'));
    let aLabels = aCat ? aCat.items.map(i => i.replace(/^Reported\s+/i, '')) : [];
    let aCounts = aCat ? aCat.items.map(i => ytdItemTotals[i] || 0) : [];
    let hasA = aCounts.some(v => v > 0);
    grChartInstances.push(new Chart(ctxSpiApron, {
      type: 'pie',
      data: { labels: hasA ? aLabels : ['لا توجد ملاحظات على الممرات'], datasets: [{ data: hasA ? aCounts : [1], backgroundColor: hasA ? ['#2980b9', '#3498db', '#1abc9c', '#16a085', '#27ae60', '#2ecc71', '#f39c12', '#e67e22', '#d35400', '#c0392b', '#8e44ad'] : ['#e0e0e0'], borderWidth: 1 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 7, font: { size: 7 } } } } }
    }));
  }

  const ctxSpiWf = document.getElementById('grAvSpiWfChart')?.getContext('2d');
  if (ctxSpiWf) {
    let g3 = [...((SPI_CONFIG_GR.find(c => c.category.includes('Runway Incursion')) || {}).items || []), ...((SPI_CONFIG_GR.find(c => c.category.includes('Bird / Wildlife')) || {}).items || []), ...((SPI_CONFIG_GR.find(c => c.category.includes('FOD')) || {}).items || [])];
    let g3L = g3.map(i => i.replace(/^Reported\s+/i, '').replace(/^Inspections in which\s+/i, ''));
    let g3C = g3.map(i => ytdItemTotals[i] || 0);
    let hasG3 = g3C.some(v => v > 0);
    grChartInstances.push(new Chart(ctxSpiWf, {
      type: 'doughnut',
      data: { labels: hasG3 ? g3L.filter((_, idx) => g3C[idx] > 0) : ['لا توجد ملاحظات مهبط/حياة برية'], datasets: [{ data: hasG3 ? g3C.filter(v => v > 0) : [1], backgroundColor: hasG3 ? ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6'] : ['#e0e0e0'], borderWidth: 1 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 7, font: { size: 7 } } } } }
    }));
  }

  const ctxSpiRep = document.getElementById('grAvSpiReportsChart')?.getContext('2d');
  if (ctxSpiRep) {
    let recTot = ytdItemTotals["Number of received safety reports"] || 0;
    let clsTot = ytdItemTotals["Number of closed safety reports"] || 0;
    let openTot = Math.max(0, recTot - clsTot);
    let ratioPct = recTot > 0 ? ((clsTot / recTot) * 100).toFixed(1) : "0.0";
    let hasRep = (recTot > 0 || clsTot > 0);
    grChartInstances.push(new Chart(ctxSpiRep, {
      type: 'doughnut',
      data: {
        labels: hasRep ? [`مغلقة (${clsTot}) - ${ratioPct}%`, `مفتوحة (${openTot})`] : ['لا توجد تقارير سلامة'],
        datasets: [{ data: hasRep ? [clsTot, openTot] : [1], backgroundColor: hasRep ? ['#28a745', '#dc3545'] : ['#e0e0e0'], borderWidth: 1 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 8, font: { size: 7.5 } } } } }
    }));
  }

  // 3. رسوم استبيان الطيارين (الصفحة 5)
  const ctxSA = document.getElementById('grAvSurveyAirChart')?.getContext('2d');
  if (ctxSA) {
    grChartInstances.push(new Chart(ctxSA, {
      type: 'bar',
      data: { labels: Object.keys(aC), datasets: [{ label: 'الاستبيانات', data: Object.values(aC), backgroundColor: '#003366', borderRadius: 4 }] },
      options: intTickOpts
    }));
  }

  const ctxSE = document.getElementById('grAvSurveyEvalChart')?.getContext('2d');
  if (ctxSE) {
    grChartInstances.push(new Chart(ctxSE, {
      type: 'doughnut',
      data: { labels: ['ممتاز', 'جيد', 'ضعيف', 'غير منطبق', 'فارغ'], datasets: [{ data: Object.values(eTC), backgroundColor: ['#28a745', '#ffc107', '#dc3545', '#6c757d', '#003366'] }] },
      options: { responsive: true, maintainAspectRatio: false }
    }));
  }

  // 4. رسم الحماية المدنية (الصفحة 7)
  const ctxCd = document.getElementById('grCdCompareChart')?.getContext('2d');
  if (ctxCd) {
    const cdKeys = ['drills', 'truckDefects', 'equipDefects', 'ppeDefects', 'commDefects', 'bldgDefects', 'pendingTotal', 'rectifiedTotal'];
    const cdLabels = ['التدريبات', 'أعطال السيارات', 'المعدات', 'مهمات الوقاية', 'الاتصالات', 'المبنى', 'المعلقة', 'المتلافية'];
    grChartInstances.push(new Chart(ctxCd, {
      type: 'bar',
      data: {
        labels: cdLabels,
        datasets: [
          { label: pmAr, data: cdKeys.map(k => Number(cdPrev.kpis?.[k] || 0)), backgroundColor: '#6c757d' },
          { label: mAr, data: cdKeys.map(k => Number(cdCur.kpis?.[k] || 0)), backgroundColor: '#dc3545' }
        ]
      },
      options: { ...intTickOpts, plugins: { title: { display: true, text: 'مقارنة مؤشرات الحماية المدنية بين الشهر السابق والحالي' } } }
    }));
  }

  // 5. رسم السلامة والصحة المهنية (الصفحة 8)
  let oshDeptMap = { "الهندسة المدنية": { open: 0, closed: 0 }, "الهندسة الميكانيكية": { open: 0, closed: 0 }, "الهندسة الكهربائية": { open: 0, closed: 0 }, "إدارة الاتصالات": { open: 0, closed: 0 }, "شركات خارجية": { open: 0, closed: 0 } };
  (oshCur.pendingList || []).forEach(x => { if (!oshDeptMap[x.dept]) oshDeptMap[x.dept] = { open: 0, closed: 0 }; oshDeptMap[x.dept].open++; });
  (oshCur.rectifiedList || []).forEach(x => { if (!oshDeptMap[x.dept]) oshDeptMap[x.dept] = { open: 0, closed: 0 }; oshDeptMap[x.dept].closed++; });
  const ctxOsh = document.getElementById('grOshDeptChart')?.getContext('2d');
  if (ctxOsh) {
    const lbs = Object.keys(oshDeptMap);
    grChartInstances.push(new Chart(ctxOsh, {
      type: 'bar',
      data: {
        labels: lbs,
        datasets: [
          { label: 'معلق', data: lbs.map(l => oshDeptMap[l].open), backgroundColor: '#dc3545' },
          { label: 'تم', data: lbs.map(l => oshDeptMap[l].closed), backgroundColor: '#28a745' }
        ]
      },
      options: { ...intTickOpts, plugins: { title: { display: true, text: 'حالات عدم المطابقة ما تم وما هو معلق طبقاً للإدارة / الجهة (OSH)' } } }
    }));
  }

  // 6. رسوم البيئة والحياة البرية (الصفحة 9)
  let envDeptMap = {}, envCatMap = {};
  (envCur.observations || []).forEach(o => {
    const isDone = o.status === 'تم';
    if (!envDeptMap[o.dept]) envDeptMap[o.dept] = { done: 0, pend: 0 };
    if (isDone) envDeptMap[o.dept].done++; else envDeptMap[o.dept].pend++;
    if (!envCatMap[o.category]) envCatMap[o.category] = { done: 0, pend: 0 };
    if (isDone) envCatMap[o.category].done++; else envCatMap[o.category].pend++;
  });
  const ctxEnv1 = document.getElementById('grEnvDeptChart')?.getContext('2d');
  if (ctxEnv1) {
    const lbs = Object.keys(envDeptMap).length ? Object.keys(envDeptMap) : ['الشئون الإدارية', 'جرين لاب', 'الهندسة المدنية', 'شركة توب'];
    grChartInstances.push(new Chart(ctxEnv1, {
      type: 'bar',
      data: {
        labels: lbs,
        datasets: [
          { label: 'تم', data: lbs.map(l => envDeptMap[l]?.done || 0), backgroundColor: '#28a745' },
          { label: 'معلق', data: lbs.map(l => envDeptMap[l]?.pend || 0), backgroundColor: '#dc3545' }
        ]
      },
      options: { ...intTickOpts, plugins: { title: { display: true, text: 'الإدارة / الجهة المعنية بحالات عدم المطابقة البيئية' } } }
    }));
  }

  const ctxEnv2 = document.getElementById('grEnvCatChart')?.getContext('2d');
  if (ctxEnv2) {
    const lbs = Object.keys(envCatMap).length ? Object.keys(envCatMap) : ['ثعبان', 'حيوانات ضالة', 'نفايات صلبة'];
    grChartInstances.push(new Chart(ctxEnv2, {
      type: 'bar',
      data: {
        labels: lbs,
        datasets: [
          { label: 'تم', data: lbs.map(l => envCatMap[l]?.done || 0), backgroundColor: '#28a745' },
          { label: 'معلق', data: lbs.map(l => envCatMap[l]?.pend || 0), backgroundColor: '#dc3545' }
        ]
      },
      options: { ...intTickOpts, plugins: { title: { display: true, text: 'حصر وتصنيف حالات عدم المطابقة البيئية' } } }
    }));
  }

  } catch (chartErr) { console.warn('GR Chart error:', chartErr); } }
  out.scrollIntoView({ behavior: 'smooth' });
}

function withDesktopReportWidth(el, fn) {
  const prevWidth = el.style.width;
  const prevMaxWidth = el.style.maxWidth;
  const prevMargin = el.style.margin;
  el.classList.add('rmf-capturing-clean');
  el.style.width = '820px';
  el.style.maxWidth = '820px';
  el.style.margin = '0 auto';
  return Promise.resolve().then(fn).finally(() => {
    el.classList.remove('rmf-capturing-clean');
    el.style.width = prevWidth;
    el.style.maxWidth = prevMaxWidth;
    el.style.margin = prevMargin;
  });
}

async function exportGrPagesAsImages(btn) {
  let el = document.getElementById('printable-general-report');
  let pages = document.querySelectorAll('#printable-general-report .gr-page');
  if (!el || el.style.display === 'none' || !pages.length) {
    await generateConsolidatedMonthlyReport();
    el = document.getElementById('printable-general-report');
    pages = document.querySelectorAll('#printable-general-report .gr-page');
    if (!el || !pages.length) return;
  }
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تصدير الصور...'; }
  const mStr = document.getElementById('grMonth')?.value || 'Report';

  try {
    const renderedPages = await withDesktopReportWidth(el, async () => {
      const arr = [];
      for (let i = 0; i < pages.length; i++) {
        if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> صفحة ${i + 1} / ${pages.length}...`;
        const cvs = await html2canvas(pages[i], { scale: (window.isMobileAppOrDevice && window.isMobileAppOrDevice()) ? 1.35 : 1.8, useCORS: true, allowTaint: true, backgroundColor: '#ffffff', logging: false });
        arr.push({
          canvas: cvs,
          filename: `General_Safety_Report_${mStr}_Page_${String(i + 1).padStart(2, '0')}.png`
        });
      }
      return arr;
    });
    if (typeof window.rmfExportMultiPages === 'function') {
      await window.rmfExportMultiPages(renderedPages, `التقرير الشهري المجمع (${mStr})`);
    }
    if (!window.isMobileAppOrDevice || !window.isMobileAppOrDevice()) {
      alert(`✅ تم تصدير جميع صفحات التقرير المجمع (${pages.length} صفحات) كصور PNG عالية الدقة بنجاح!`);
    }
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء تصدير الصور.");
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = origHtml; }
  }
}

async function exportGrPDF(btn) {
  let el = document.getElementById('printable-general-report');
  let pages = document.querySelectorAll('#printable-general-report .gr-page');
  if (!el || el.style.display === 'none' || !pages.length) {
    await generateConsolidatedMonthlyReport();
    el = document.getElementById('printable-general-report');
    pages = document.querySelectorAll('#printable-general-report .gr-page');
    if (!el || !pages.length) return;
  }
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تجهيز ملف PDF...'; }
  const mStr = document.getElementById('grMonth')?.value || 'Report';

  try {
    await withDesktopReportWidth(el, async () => {
      const JsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
      let pdf = null;
      if (JsPDFCtor) {
        pdf = new JsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      } else {
        pdf = await html2pdf().set({ jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' } }).from(document.createElement('div')).toPdf().get('pdf');
      }

      const pdfW = 210;
      const pdfH = 297;
      const margin = 6;
      const maxW = pdfW - margin * 2;
      const maxH = pdfH - margin * 2;

      for (let i = 0; i < pages.length; i++) {
        if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> تجهيز PDF (${i + 1} / ${pages.length})...`;
        const cvs = await html2canvas(pages[i], {
          scale: (window.isMobileAppOrDevice && window.isMobileAppOrDevice()) ? 1.35 : 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false
        });
        const imgData = cvs.toDataURL('image/jpeg', 0.96);

        let imgW = maxW;
        let imgH = (cvs.height * imgW) / cvs.width;
        if (imgH > maxH) {
          imgH = maxH;
          imgW = (cvs.width * imgH) / cvs.height;
        }
        const x = (pdfW - imgW) / 2;
        const y = margin;

        if (i > 0) pdf.addPage('a4', 'portrait');
        pdf.addImage(imgData, 'JPEG', x, y, imgW, imgH, undefined, 'FAST');
      }

      if (typeof window.rmfExportJsPdfInstance === 'function') {
        await window.rmfExportJsPdfInstance(pdf, `General_Department_Monthly_Report_${mStr}.pdf`, `التقرير الشهري المجمع (${mStr})`);
      } else {
        pdf.save(`General_Department_Monthly_Report_${mStr}.pdf`);
      }
    });
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء إنشاء ملف PDF، يرجى المحاولة مرة أخرى.");
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = origHtml; }
  }
}

async function sendGrViaEmail(btn) {
  const mStr = document.getElementById('grMonth')?.value;
  let el = document.getElementById('printable-general-report');
  let pages = document.querySelectorAll('#printable-general-report .gr-page');
  if (!el || el.style.display === 'none' || !pages.length) {
    await generateConsolidatedMonthlyReport();
    el = document.getElementById('printable-general-report');
    pages = document.querySelectorAll('#printable-general-report .gr-page');
    if (!el || !pages.length) return;
  }
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري إرسال التقرير بالإيميل...'; }
  const mgrName = document.getElementById('grManagerName')?.value || 'محمد محمد مرسي';

  try {
    const imgData = await withDesktopReportWidth(el, async () => {
      const pageCanvases = [];
      let totalH = 0;
      const targetW = 720;
      for (let i = 0; i < pages.length; i++) {
        const c = await html2canvas(pages[i], { scale: 1.0, useCORS: true, allowTaint: true, backgroundColor: '#ffffff', logging: false });
        const scaledH = Math.round((c.height * targetW) / c.width);
        pageCanvases.push({ c, h: scaledH });
        totalH += scaledH + 8;
      }
      const scaleDown = totalH > 6000 ? (6000 / totalH) : 1;
      const merged = document.createElement('canvas');
      merged.width = Math.round(targetW * scaleDown);
      merged.height = Math.round(totalH * scaleDown);
      const ctx = merged.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, merged.width, merged.height);
      let y = 0;
      for (const item of pageCanvases) {
        const drawH = Math.round(item.h * scaleDown);
        ctx.drawImage(item.c, 0, y, merged.width, drawH);
        y += drawH + Math.round(8 * scaleDown);
      }
      return merged.toDataURL('image/jpeg', 0.78);
    });

    await fetch(window.API_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'sendReportEmail',
        sessionToken: getModuleSessionToken(),
        performedBy: mgrName,
        subject: `التقرير الشهري المجمع لإدارة السلامة والمطابقة - ${mStr}`,
        htmlBody: `<div dir="rtl" style="font-family:Arial,sans-serif;color:#333;"><h2>التقرير الشهري المجمع للإدارة العامة للسلامة والمطابقة - ${mStr}</h2><p>إعداد واعتماد: <b>${mgrName}</b> - مدير إدارة السلامة والمطابقة</p><img src="cid:monthlyReportImage" style="max-width:100%;border:1px solid #ddd;border-radius:8px;"></div>`,
        imageData: imgData,
        imageName: `General_Safety_Report_${mStr}.jpg`
      })
    });
    alert("✅ تم إرسال التقرير الشهري المجمع بالإيميل بنجاح!");
  } catch (err) {
    console.error(err);
    alert("❌ تعذر إرسال الإيميل، يرجى التحقق من الاتصال.");
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = origHtml; }
  }
}

window.initGeneralReportSection = initGeneralReportSection;
window.addGrRecommendationRow = addGrRecommendationRow;
window.generateConsolidatedMonthlyReport = generateConsolidatedMonthlyReport;
window.exportGrPagesAsImages = exportGrPagesAsImages;
window.exportGrPDF = exportGrPDF;
window.sendGrViaEmail = sendGrViaEmail;

if (document.readyState !== 'loading') {
  initGeneralReportSection();
}

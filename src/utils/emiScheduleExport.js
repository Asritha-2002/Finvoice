import finvoisLogoUrl from '../assets/finvois.png';
import { formatInr } from './emiCalculator';

const GREY_HEADER_FONT = 'FF4B5563';
const GREY_HEADER_FILL = 'FFF3F4F6';
const BORDER_GREY = 'FFE5E7EB';

function roundAmount(n) {
  return Math.round(Number(n) || 0);
}

/** ExcelJS expects Node Buffer in several code paths — polyfill for the browser. */
async function ensureBufferPolyfill() {
  if (typeof globalThis.Buffer !== 'undefined') return;
  const { Buffer } = await import('buffer');
  globalThis.Buffer = Buffer;
}

async function getExcelJS() {
  await ensureBufferPolyfill();
  const mod = await import('exceljs');
  return mod.default ?? mod;
}

/** Load logo as base64 (reliable in browser; ArrayBuffer alone breaks ExcelJS addImage). */
async function loadLogoBase64() {
  try {
    const response = await fetch(finvoisLogoUrl);
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64 || null);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function downloadBuffer(buffer, filename) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function colLetter(col) {
  let letter = '';
  let n = col;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

function styleHeaderRow(row, colCount) {
  row.height = 26;
  for (let c = 1; c <= colCount; c += 1) {
    const cell = row.getCell(c);
    cell.font = { bold: true, size: 11, color: { argb: GREY_HEADER_FONT } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: GREY_HEADER_FILL },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: BORDER_GREY } },
      left: { style: 'thin', color: { argb: BORDER_GREY } },
      bottom: { style: 'thin', color: { argb: BORDER_GREY } },
      right: { style: 'thin', color: { argb: BORDER_GREY } },
    };
  }
}

function styleDataRow(row, colCount) {
  row.height = 20;
  for (let c = 1; c <= colCount; c += 1) {
    const cell = row.getCell(c);
    cell.alignment = {
      vertical: 'middle',
      horizontal: c === 1 ? 'center' : 'right',
    };
    cell.border = {
      left: { style: 'thin', color: { argb: BORDER_GREY } },
      right: { style: 'thin', color: { argb: BORDER_GREY } },
      bottom: { style: 'thin', color: { argb: BORDER_GREY } },
    };
    if (c > 1 && typeof cell.value === 'number') {
      cell.numFmt = '#,##0';
    }
  }
}

/**
 * Build and download a formatted .xlsx amortization schedule (logo, styled headers, column widths).
 */
export async function downloadEmiScheduleExcel({
  rows,
  viewMode,
  loanAmount,
  interestRate,
  tenureYears,
  emi,
  totalInterest,
  totalAmount,
}) {
  const periodLabel = viewMode === 'yearly' ? 'Year' : 'Month';
  const hasPrepay = rows.some((r) => (r.prepayment || 0) > 0);

  const tableHeaders = [
    periodLabel,
    'Principal (₹)',
    'Interest (₹)',
    'Total Payment (₹)',
  ];
  if (hasPrepay) tableHeaders.push('Prepayment (₹)');
  tableHeaders.push('Balance (₹)');

  const colCount = tableHeaders.length;
  const lastCol = colLetter(colCount);

  const ExcelJS = await getExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Finvois';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Amortization', {
    views: [{ showGridLines: true }],
  });

  sheet.columns = tableHeaders.map((label, i) => {
    if (i === 0) return { width: 12 };
    if (label.includes('Payment') || label.includes('Balance')) return { width: 20 };
    return { width: 18 };
  });

  const logoBase64 = await loadLogoBase64();
  if (logoBase64) {
    try {
      const imageId = workbook.addImage({
        base64: logoBase64,
        extension: 'png',
      });
      sheet.addImage(imageId, {
        tl: { col: 0, row: 0 },
        ext: { width: 200, height: 52 },
      });
    } catch {
      /* export continues without logo */
    }
  }

  sheet.getRow(1).height = 40;
  sheet.getRow(2).height = 18;
  sheet.getRow(3).height = 8;

  let rowIndex = 5;
  const summaryLines = [
    'EMI Calculator - Amortization Schedule',
    `Loan amount: ${formatInr(loanAmount)}`,
    `Interest rate: ${interestRate}% p.a. | Tenure: ${tenureYears} years`,
    `Monthly EMI: ${formatInr(emi)} | Total interest: ${formatInr(totalInterest)} | Total payable: ${formatInr(totalAmount)}`,
    `Schedule view: ${viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}`,
  ];

  summaryLines.forEach((text, i) => {
    const row = sheet.getRow(rowIndex);
    row.height = i === 0 ? 24 : 20;
    const cell = row.getCell(1);
    cell.value = text;
    cell.font =
      i === 0
        ? { bold: true, size: 13, color: { argb: 'FF111827' } }
        : { size: 11, color: { argb: 'FF374151' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    sheet.mergeCells(`A${rowIndex}:${lastCol}${rowIndex}`);
    rowIndex += 1;
  });

  rowIndex += 1;

  const headerRow = sheet.getRow(rowIndex);
  tableHeaders.forEach((header, i) => {
    headerRow.getCell(i + 1).value = header;
  });
  styleHeaderRow(headerRow, colCount);

  const headerRowIndex = rowIndex;
  rowIndex += 1;

  rows.forEach((r) => {
    const row = sheet.getRow(rowIndex);
    const values = [
      r.period,
      roundAmount(r.principal),
      roundAmount(r.interest),
      roundAmount(r.emi),
    ];
    if (hasPrepay) values.push(roundAmount(r.prepayment || 0));
    values.push(roundAmount(r.balance));

    values.forEach((val, i) => {
      row.getCell(i + 1).value = val;
    });
    styleDataRow(row, colCount);
    rowIndex += 1;
  });

  sheet.views = [
    {
      state: 'frozen',
      xSplit: 0,
      ySplit: headerRowIndex,
      topLeftCell: `A${headerRowIndex + 1}`,
      activeCell: `A${headerRowIndex + 1}`,
    },
  ];

  const filename = `emi-schedule-${viewMode}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBuffer(buffer, filename);
}

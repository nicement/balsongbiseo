import type { Borders, Alignment } from 'exceljs';
import { ParcelItem } from '../types';

export interface GenerateExcelOptions {
  items: ParcelItem[];
  password?: string;
  protectSheet?: boolean;
  sheetName?: string;
  partnerName?: string;
}

/**
 * Builds an Excel workbook with a 2-tier header structure and optional password protection
 */
export async function generateParcelExcelBlob(options: GenerateExcelOptions): Promise<{ blob: Blob; fileName: string }> {
  const {
    items,
    password = '',
    protectSheet = false,
    sheetName = '택배발송목록',
    partnerName = '택배사',
  } = options;

  // Loaded on demand: exceljs is large and only needed when exporting
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = '발송비서 (Balsong-Biseo)';
  workbook.created = new Date();
  workbook.properties.date1904 = false;

  const worksheet = workbook.addWorksheet(sheetName, {
    views: [{ showGridLines: true, state: 'frozen', ySplit: 2 }],
  });

  // Set column configurations and widths
  worksheet.columns = [
    { key: 'no', width: 8 }, // Col A
    { key: 'senderName', width: 16 }, // Col B
    { key: 'senderPhone', width: 18 }, // Col C
    { key: 'recipientName', width: 16 }, // Col D
    { key: 'recipientPhone', width: 18 }, // Col E
    { key: 'recipientAddress', width: 42 }, // Col F
    { key: 'notes', width: 26 }, // Col G
    { key: 'meta', width: 22 }, // Col H
  ];

  // -------------------------------------------------------------
  // Row 1: Level-1 Tier Header
  // -------------------------------------------------------------
  const row1 = worksheet.getRow(1);
  row1.height = 28;

  row1.getCell(1).value = 'No.';
  row1.getCell(2).value = '보내는 사람 (송하인)';
  row1.getCell(4).value = '받는 사람 (수하인)';
  row1.getCell(8).value = '접수 일시';

  // Merge Level-1 cells
  worksheet.mergeCells('A1:A2');
  worksheet.mergeCells('B1:C1');
  worksheet.mergeCells('D1:G1');
  worksheet.mergeCells('H1:H2');

  // -------------------------------------------------------------
  // Row 2: Level-2 Tier Header
  // -------------------------------------------------------------
  const row2 = worksheet.getRow(2);
  row2.height = 26;

  row2.getCell(2).value = '성명 / 상호';
  row2.getCell(3).value = '전화번호';
  row2.getCell(4).value = '성명';
  row2.getCell(5).value = '전화번호';
  row2.getCell(6).value = '배송지 주소';
  row2.getCell(7).value = '비고 / 요청사항';

  // -------------------------------------------------------------
  // Styling Headers
  // -------------------------------------------------------------
  const borderThin: Partial<Borders> = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  };

  // Level 1: No and Meta styling
  ['A1', 'A2', 'H1', 'H2'].forEach((pos) => {
    const c = worksheet.getCell(pos);
    c.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF1F5F9' }, // Light Slate
    };
    c.font = { name: 'Malgun Gothic', bold: true, size: 10, color: { argb: 'FF334155' } };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
    c.border = borderThin;
  });

  // Level 1: Sender Header (B1:C1)
  ['B1', 'C1'].forEach((pos) => {
    const c = worksheet.getCell(pos);
    c.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2E8F0' }, // Slate 200
    };
    c.font = { name: 'Malgun Gothic', bold: true, size: 11, color: { argb: 'FF0F172A' } };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
    c.border = borderThin;
  });

  // Level 1: Recipient Header (D1:G1)
  ['D1', 'E1', 'F1', 'G1'].forEach((pos) => {
    const c = worksheet.getCell(pos);
    c.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFDBEAFE' }, // Blue 100
    };
    c.font = { name: 'Malgun Gothic', bold: true, size: 11, color: { argb: 'FF1E3A8A' } };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
    c.border = borderThin;
  });

  // Level 2 Sub-headers (Row 2, B2:G2)
  for (let col = 2; col <= 7; col++) {
    const c = row2.getCell(col);
    const isSender = col <= 3;
    c.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isSender ? 'FFF8FAFC' : 'FFEFF6FF' },
    };
    c.font = { name: 'Malgun Gothic', bold: true, size: 9.5, color: { argb: isSender ? 'FF475569' : 'FF2563EB' } };
    c.alignment = { vertical: 'middle', horizontal: 'center' };
    c.border = borderThin;
  }

  // -------------------------------------------------------------
  // Data Rows
  // -------------------------------------------------------------
  items.forEach((item, idx) => {
    const rowIndex = idx + 3;
    const r = worksheet.getRow(rowIndex);
    r.height = 24;

    const isEven = idx % 2 === 1;
    const bgArgb = isEven ? 'FFFBFDFE' : 'FFFFFFFF';

    r.getCell(1).value = idx + 1;
    r.getCell(2).value = item.senderName || '-';
    r.getCell(3).value = item.senderPhone || '-';
    r.getCell(4).value = item.recipientName || '-';
    r.getCell(5).value = item.recipientPhone || '-';
    r.getCell(6).value = item.recipientAddress || '-';
    r.getCell(7).value = item.notes || '';
    r.getCell(8).value = item.processedAt || new Date().toLocaleDateString('ko-KR');

    // Alignments & Styles
    const alignments: Partial<Alignment>[] = [
      { vertical: 'middle', horizontal: 'center' }, // 1: No
      { vertical: 'middle', horizontal: 'center' }, // 2: Sender Name
      { vertical: 'middle', horizontal: 'center' }, // 3: Sender Phone
      { vertical: 'middle', horizontal: 'center' }, // 4: Recipient Name
      { vertical: 'middle', horizontal: 'center' }, // 5: Recipient Phone
      { vertical: 'middle', horizontal: 'left', wrapText: true }, // 6: Address
      { vertical: 'middle', horizontal: 'left' }, // 7: Notes
      { vertical: 'middle', horizontal: 'center' }, // 8: Meta
    ];

    for (let col = 1; col <= 8; col++) {
      const cell = r.getCell(col);
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: bgArgb },
      };
      cell.font = { name: 'Malgun Gothic', size: 9.5, color: { argb: 'FF1E293B' } };
      cell.alignment = alignments[col - 1];
      cell.border = borderThin;
    }
  });

  // Apply Worksheet Protection if password is provided
  if (protectSheet && password) {
    await worksheet.protect(password, {
      selectLockedCells: true,
      selectUnlockedCells: true,
      formatCells: false,
      formatColumns: false,
      formatRows: false,
      insertColumns: false,
      insertRows: false,
      deleteColumns: false,
      deleteRows: false,
      sort: true,
      autoFilter: true,
    });
  }

  // Generate initial buffer from ExcelJS
  const initialBuffer = await workbook.xlsx.writeBuffer();
  let finalBuffer: ArrayBuffer | Uint8Array = initialBuffer;

  // If password encryption is requested, apply workbook-level open encryption via AES Agile Encryption
  if (protectSheet && password && password.trim().length > 0) {
    try {
      // @ts-ignore - prebuilt browser bundle, no types
      const XlsxPopulate = (await import('xlsx-populate/browser/xlsx-populate')).default;
      const encrypted = await XlsxPopulate.fromDataAsync(initialBuffer);
      finalBuffer = await encrypted.outputAsync({ type: 'uint8array', password: password.trim() });
    } catch (encryptErr) {
      console.warn('Workbook open encryption failed, falling back to worksheet protection:', encryptErr);
    }
  }

  const blob = new Blob([finalBuffer as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const cleanPartner = (partnerName || '택배발송').replace(/[\\/:*?"<>|]/g, '');
  const fileName = `${cleanPartner}_배송요청목록_${dateStr}.xlsx`;

  return { blob, fileName };
}

/**
 * Triggers a browser download of the generated file
 */
export function downloadExcelFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

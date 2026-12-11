const SHEETS = {
  Murid: ['ID', 'Nama', 'Kelas', 'WhatsApp Orang Tua'],
  Guru: ['ID', 'Nama', 'Jabatan / Mapel', 'WhatsApp'],
  Absensi: ['Waktu', 'Tanggal', 'ID', 'Nama', 'Tipe', 'Kelas / Jabatan', 'Status', 'WhatsApp'],
  LogAktivitas: ['Waktu', 'Aktivitas', 'Detail'],
  Pengaturan: ['Pengaturan', 'Nilai']
};

const DEFAULT_SETTINGS = [
  ['Nama Sekolah', 'SEKOLAH SAYA'],
  ['Tahun Ajaran', '2025/2026'],
  ['Warna Utama', '#2875d2'],
  ['Teks Kartu', 'Kartu wajib dibawa setiap hari'],
  ['Template WhatsApp', 'Halo, {nama} tercatat {status} pada {tanggal} pukul {waktu}. Salam, {sekolah}'],
  ['Koneksi WhatsApp', 'Manual — petugas menekan tombol kirim']
];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('HADIRIN')
    .addItem('Buka aplikasi absensi', 'showSidebar')
    .addItem('Import data dari Excel', 'showExcelImport')
    .addSeparator()
    .addItem('Siapkan / perbaiki sheet', 'setupSheets')
    .addItem('Cek kesiapan aplikasi', 'checkInstallation')
    .addToUi();
}

function onInstall() {
  onOpen();
  setupSheets();
}

function showSidebar() {
  setupSheets();
  const html = HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('HADIRIN — Absensi Sekolah')
    .setWidth(1120)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  SpreadsheetApp.getUi().showSidebar(html);
}

function showExcelImport() {
  setupSheets();
  const html = HtmlService.createHtmlOutputFromFile('ExcelImport')
    .setWidth(620)
    .setHeight(700)
    .setTitle('Import data warga sekolah dari Excel');
  SpreadsheetApp.getUi().showModalDialog(html, 'Import data dari Excel');
}

function doGet() {
  setupSheets();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('HADIRIN — Absensi Sekolah')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEETS).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    const headers = SHEETS[name];
    if (sheet.getMaxColumns() < headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#102b46').setFontColor('#ffffff');
    sheet.autoResizeColumns(1, headers.length);
  });
  const settings = ss.getSheetByName('Pengaturan');
  const existing = settings.getLastRow() > 1 ? settings.getRange(2, 1, settings.getLastRow() - 1, 2).getValues() : [];
  const existingKeys = existing.map(row => String(row[0]));
  const missing = DEFAULT_SETTINGS.filter(row => !existingKeys.includes(row[0]));
  if (settings.getLastRow() === 1) settings.getRange(2, 1, DEFAULT_SETTINGS.length, 2).setValues(DEFAULT_SETTINGS);
  else if (missing.length) settings.getRange(settings.getLastRow() + 1, 1, missing.length, 2).setValues(missing);
  setupPhoneFormatting_(ss.getSheetByName('Murid'));
  setupPhoneFormatting_(ss.getSheetByName('Guru'));
  setupAbsensiFormatting_(ss.getSheetByName('Absensi'));
  return 'Sheet aplikasi siap digunakan.';
}

function setupPhoneFormatting_(sheet) {
  if (sheet && sheet.getMaxRows() > 1) sheet.getRange(2, 4, Math.max(sheet.getMaxRows() - 1, 1)).setNumberFormat('@');
}

function setupAbsensiFormatting_(sheet) {
  if (sheet && sheet.getMaxRows() > 1) {
    sheet.getRange(2, 1, Math.max(sheet.getMaxRows() - 1, 1)).setNumberFormat('dd/mm/yyyy hh:mm:ss');
    sheet.getRange(2, 8, Math.max(sheet.getMaxRows() - 1, 1)).setNumberFormat('@');
  }
}

function checkInstallation() {
  setupSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const missing = Object.keys(SHEETS).filter(name => !ss.getSheetByName(name));
  const peopleCount = getAppData().people.length;
  const message = 'Pemeriksaan selesai.\n\nSheet siap: ' + (missing.length ? 'tidak — ' + missing.join(', ') : 'ya') + '\nWarga sekolah terdaftar: ' + peopleCount + '\nPenyimpanan: Google Spreadsheet\nWhatsApp: Manual/tautan siap-kirim\n\nPengiriman otomatis memerlukan WhatsApp Business API.';
  SpreadsheetApp.getUi().alert('HADIRIN — Cek kesiapan', message, SpreadsheetApp.getUi().ButtonSet.OK);
  return message;
}

function getAppData() {
  setupSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return {
    people: [...readPeople_(ss.getSheetByName('Murid'), 'student'), ...readPeople_(ss.getSheetByName('Guru'), 'teacher')],
    attendance: readObjects_(ss.getSheetByName('Absensi')),
    logs: readObjects_(ss.getSheetByName('LogAktivitas')).reverse().slice(0, 100),
    settings: readSettings_(ss.getSheetByName('Pengaturan')),
    timezone: ss.getSpreadsheetTimeZone(),
    ready: true
  };
}

function readPeople_(sheet, type) {
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getValues()
    .filter(r => r[0] !== '')
    .map(r => ({ id: String(r[0]).trim(), name: String(r[1]).trim(), className: String(r[2] || '').trim(), phone: normalizePhone_(r[3]), type }));
}

function readObjects_(sheet) {
  if (sheet.getLastRow() < 2) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  return data.filter(r => r[0] !== '').map(row => {
    const o = {};
    headers.forEach((h, i) => o[h] = row[i] instanceof Date ? row[i].toISOString() : row[i]);
    return o;
  });
}

function readSettings_(sheet) {
  const settings = {};
  if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues().forEach(r => { if (r[0]) settings[r[0]] = r[1]; });
  return settings;
}

function savePerson(person) {
  setupSheets();
  const type = person.type === 'teacher' ? 'teacher' : 'student';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(type === 'student' ? 'Murid' : 'Guru');
  const id = String(person.id || '').trim();
  const name = String(person.name || '').trim();
  const className = String(person.className || '').trim();
  const phone = normalizePhone_(person.phone);
  if (!id || !name) throw new Error('ID dan nama wajib diisi.');
  if (!/^[A-Za-z0-9._-]{2,30}$/.test(id)) throw new Error('ID hanya boleh memakai huruf, angka, titik, strip, atau garis bawah (2–30 karakter).');
  if (phone && !/^\d{10,15}$/.test(phone)) throw new Error('Nomor WhatsApp harus 10–15 digit, contoh 6281234567890.');
  const other = ss.getSheetByName(type === 'student' ? 'Guru' : 'Murid');
  if (findPersonRow_(other, id)) throw new Error('ID sudah digunakan oleh warga sekolah lain.');
  const row = findPersonRow_(sheet, id);
  sheet.getRange(row || sheet.getLastRow() + 1, 1, 1, 4).setValues([[id, safeCellText_(name), safeCellText_(className), phone]]);
  logActivity_(row ? 'Data diperbarui' : 'Data ditambahkan', name + ' (' + id + ').');
  return getAppData();
}

/** Import Excel rows that have already been parsed in the browser. Existing IDs of the same type are updated. */
function importPeopleFromExcel(rows, type) {
  setupSheets();
  if (!Array.isArray(rows) || !rows.length) throw new Error('File Excel tidak berisi baris data.');
  if (rows.length > 3000) throw new Error('Maksimal 3.000 baris per proses import. Bagi file menjadi beberapa bagian.');
  if (type !== 'student' && type !== 'teacher') throw new Error('Pilih tipe data murid atau guru.');

  const lock = LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const target = ss.getSheetByName(type === 'student' ? 'Murid' : 'Guru');
    const other = ss.getSheetByName(type === 'student' ? 'Guru' : 'Murid');
    const targetRows = target.getLastRow() > 1 ? target.getRange(2, 1, target.getLastRow() - 1, 4).getValues() : [];
    const existing = new Map();
    targetRows.forEach((row, i) => { if (row[0] !== '') existing.set(String(row[0]).trim().toLowerCase(), i + 2); });
    const otherIds = new Set(readPeople_(other, type === 'student' ? 'teacher' : 'student').map(p => p.id.toLowerCase()));
    const seen = new Set();
    const updates = [];
    const inserts = [];
    const errors = [];
    let skipped = 0;

    rows.forEach((raw, index) => {
      const line = index + 2;
      const id = String(raw && raw.id != null ? raw.id : '').trim();
      const name = String(raw && raw.name != null ? raw.name : '').trim();
      const className = String(raw && raw.className != null ? raw.className : '').trim();
      const phone = normalizePhone_(raw && raw.phone);
      const problems = [];
      if (!id) problems.push('ID kosong');
      else if (!/^[A-Za-z0-9._-]{2,30}$/.test(id)) problems.push('ID harus 2–30 karakter: huruf, angka, titik, _ atau -');
      if (!name) problems.push('nama kosong');
      if (phone && !/^\d{10,15}$/.test(phone)) problems.push('nomor WA harus 10–15 digit dengan kode negara');
      const key = id.toLowerCase();
      if (id && seen.has(key)) problems.push('ID duplikat di file');
      if (id && otherIds.has(key)) problems.push('ID sudah dipakai tipe warga sekolah lain');
      if (problems.length) {
        skipped++;
        if (errors.length < 50) errors.push('Baris ' + line + ' (' + (id || 'tanpa ID') + '): ' + problems.join(', '));
        return;
      }
      seen.add(key);
      const values = [id, safeCellText_(name), safeCellText_(className), phone];
      if (existing.has(key)) updates.push({ row: existing.get(key), values });
      else inserts.push(values);
    });

    updates.forEach(item => target.getRange(item.row, 1, 1, 4).setValues([item.values]));
    if (inserts.length) target.getRange(target.getLastRow() + 1, 1, inserts.length, 4).setValues(inserts);
    setupPhoneFormatting_(target);
    const added = inserts.length;
    const updated = updates.length;
    logActivity_('Import Excel', (type === 'student' ? 'Murid' : 'Guru') + ': ' + added + ' ditambahkan, ' + updated + ' diperbarui, ' + skipped + ' dilewati.');
    return { added, updated, skipped, errors, total: rows.length };
  } finally {
    lock.releaseLock();
  }
}

function safeCellText_(value) {
  const text = String(value == null ? '' : value).trim();
  return /^[=+@]/.test(text) ? "'" + text : text;
}

function deletePerson(id, type) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(type === 'teacher' ? 'Guru' : 'Murid');
  const row = findPersonRow_(sheet, id);
  if (!row) throw new Error('Data tidak ditemukan.');
  const name = sheet.getRange(row, 2).getValue();
  sheet.deleteRow(row);
  logActivity_('Data dihapus', name + ' (' + id + ').');
  return getAppData();
}

function recordAttendance(rawCode) {
  setupSheets();
  const value = String(rawCode || '').trim();
  const match = value.match(/^ABSEN:(student|teacher):(.+)$/i);
  const id = match ? match[2].trim() : value;
  if (!id) throw new Error('Masukkan kode QR atau ID.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = [...readPeople_(ss.getSheetByName('Murid'), 'student'), ...readPeople_(ss.getSheetByName('Guru'), 'teacher')];
  const person = people.find(p => p.id.toLowerCase() === id.toLowerCase());
  if (!person) throw new Error('Kode tidak ditemukan. Periksa ID warga sekolah.');
  if (match && person.type !== match[1].toLowerCase()) throw new Error('Tipe pada QR tidak cocok dengan data warga sekolah.');
  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const sheet = ss.getSheetByName('Absensi');
    const today = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    if (sheet.getLastRow() > 1) {
      const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getValues();
      const duplicate = rows.find(r => String(r[1]) === today && String(r[2]).toLowerCase() === person.id.toLowerCase());
      if (duplicate) return { duplicate: true, person, record: { waktu: duplicate[0], tanggal: today, status: 'Hadir' } };
    }
    const now = new Date();
    const dateText = Utilities.formatDate(now, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    const timeText = Utilities.formatDate(now, ss.getSpreadsheetTimeZone(), 'HH:mm:ss');
    sheet.appendRow([now, dateText, person.id, person.name, person.type === 'student' ? 'Murid' : 'Guru', person.className, 'Hadir', person.phone]);
    logActivity_('Scan kehadiran', person.name + ' (' + person.id + ') tercatat hadir.');
    return { duplicate: false, person, record: { waktu: timeText, tanggal: dateText, status: 'Hadir' } };
  } finally { lock.releaseLock(); }
}

function saveSettings(settings) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Pengaturan');
  const values = [
    ['Nama Sekolah', settings.schoolName || 'SEKOLAH SAYA'],
    ['Tahun Ajaran', settings.schoolYear || ''],
    ['Warna Utama', settings.accent || '#2875d2'],
    ['Teks Kartu', settings.cardText || ''],
    ['Template WhatsApp', settings.template || ''],
    ['Koneksi WhatsApp', 'Manual — petugas menekan tombol kirim']
  ];
  sheet.getRange(2, 1, values.length, 2).setValues(values);
  logActivity_('Pengaturan diperbarui', 'Identitas sekolah, tampilan, atau template pesan diperbarui.');
  return getAppData();
}

function clearActivityLogs() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('LogAktivitas');
  if (sheet.getLastRow() > 1) sheet.deleteRows(2, sheet.getLastRow() - 1);
  return getAppData();
}

function logActivity_(action, detail) {
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName('LogAktivitas').appendRow([new Date(), action, detail]);
}

function findPersonRow_(sheet, id) {
  if (!sheet || sheet.getLastRow() < 2) return 0;
  const found = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).createTextFinder(String(id)).matchEntireCell(true).matchCase(false).findNext();
  return found ? found.getRow() : 0;
}

function normalizePhone_(phone) { return String(phone || '').replace(/\D/g, ''); }

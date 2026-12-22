/**
 * Green Lotus Utsav: lead capture
 * Saves each website enquiry to the "Leads" tab and emails a notification.
 * Setup steps: see SETUP.md in this folder.
 */

// Email address that receives lead alerts. Leave blank to use the Google account that owns this script.
var NOTIFY_EMAIL = 'sourav.grover94@gmail.com, ankit03992@gmail.com';
var SHEET_NAME = 'Leads';
var HEADERS = ['Date & Time', 'Name', 'Mobile', 'Email', 'Budget', 'Page', 'Referrer'];

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Honeypot: bots fill the hidden "website" field; ignore them silently.
  if (p.website) return json_({ ok: true });

  var name = clean_(p.name, 80);
  var phone = clean_(p.phone, 15).replace(/\D/g, '');
  var email = clean_(p.email, 120);
  var budget = clean_(p.budget, 40);
  if (!name || !/^[6-9]\d{9}$/.test(phone)) return json_({ ok: false, error: 'invalid' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([
      new Date(),
      safe_(name),
      "'" + phone,
      safe_(email),
      safe_(budget),
      safe_(clean_(p.page, 300)),
      safe_(clean_(p.referrer, 300))
    ]);
  } finally {
    lock.releaseLock();
  }

  var to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  var rows = [['Name', name], ['Mobile', '+91 ' + phone], ['Email', email || '-'], ['Budget', budget || '-'],
              ['Page', p.page || '-'], ['Referrer', p.referrer || '-']];
  var html = '<h2 style="color:#1a3c2e;font-family:Arial">New Lead: Green Lotus Utsav</h2>' +
    '<table cellpadding="8" style="border-collapse:collapse;font-family:Arial;font-size:14px">' +
    rows.map(function(r) {
      return '<tr><td style="border:1px solid #ddd;background:#f4f7f5"><b>' + r[0] + '</b></td>' +
             '<td style="border:1px solid #ddd">' + esc_(r[1]) + '</td></tr>';
    }).join('') + '</table>' +
    '<p><a href="tel:+91' + phone + '">Call</a> &nbsp;|&nbsp; <a href="https://wa.me/91' + phone + '">WhatsApp</a> &nbsp;|&nbsp; ' +
    '<a href="' + getSpreadsheet_().getUrl() + '">Open Sheet</a></p>';

  var opts = { to: to, subject: 'New Lead: ' + name + ' (+91 ' + phone + ')', htmlBody: html };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) opts.replyTo = email;
  MailApp.sendEmail(opts);

  return json_({ ok: true });
}

// Works whether the script is opened from a Sheet or created standalone at script.google.com.
// Standalone: creates a "Green Lotus Utsav Leads" sheet in your Drive on first use and remembers it.
function getSpreadsheet_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (err) {}
  if (ss) return ss;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  ss = SpreadsheetApp.create('Green Lotus Utsav Leads');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

// Run this once from the editor (select "setup", click Run) to grant permissions and send a test email.
function setup() {
  var ss = getSpreadsheet_();
  var to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(to, 'Green Lotus Utsav: lead alerts are working',
    'Leads will be saved here: ' + ss.getUrl());
  Logger.log('Test email sent to ' + to + '. Sheet: ' + ss.getUrl());
}

function doGet() {
  return json_({ ok: true, message: 'Green Lotus Utsav lead endpoint is running' });
}

function clean_(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
// Stop values like "=HYPERLINK(...)" from running as formulas in the sheet.
function safe_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }
function esc_(v) {
  return String(v).replace(/[&<>"']/g, function(c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

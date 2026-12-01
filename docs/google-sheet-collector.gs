// CCA 2026: receives each finished onboarding and adds ONE ROW to this Google Sheet. No server, no database.
// Paste this whole file into Extensions > Apps Script (in the Sheet you want the results in), then Deploy > New deployment > Web app:
//   Execute as: Me.   Who has access: Anyone.   Copy the Web app URL: that is the collector address. See docs/COLLECT_TO_GOOGLE_SHEET.md.
var NOTIFY = 'goldcoastgamesghana@gmail.com';   // every finished onboarding is also emailed here

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActive(), sh = d.game ? (ss.getSheetByName('Welcome game') || ss.insertSheet('Welcome game')) : ss.getSheets()[0];   // welcome-game scores get their own tab
    var head = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (d.update) {   // a later answer for a row we already have (the yes/no, the pledge): fill those cells on that row
      var idc = head.indexOf('id') + 1, rows = sh.getRange(2, idc, Math.max(sh.getLastRow() - 1, 1), 1).getValues(), at = -1;
      for (var r = 0; r < rows.length; r++) if (String(rows[r][0]) === String(d.update)) { at = r + 2; break; }
      if (at > 0) Object.keys(d).forEach(function (k) {
        if (k === 'id' || k === 'update' || k === 'game') return;
        var col = head.indexOf(k); if (col < 0) { head.push(k); col = head.length - 1; sh.getRange(1, col + 1).setValue(k); }
        sh.getRange(at, col + 1).setValue(d[k]);
      });
      return out({ ok: true, updated: at > 0 });
    }
    if (head.indexOf('id') > -1 && d.id) {   // a retry of a row we already have is ignored
      var ids = sh.getRange(2, head.indexOf('id') + 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
      for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(d.id)) return out({ ok: true, duplicate: true });
    }
    Object.keys(d).forEach(function (k) { if (head.indexOf(k) < 0) head.push(k); });   // new fields become new columns
    sh.getRange(1, 1, 1, head.length).setValues([head]);
    sh.appendRow(head.map(function (h) { return d[h] === undefined ? '' : d[h]; }));
    if (!d.game) try {   // an email to the inbox, so results arrive there as well as in the Sheet (a mail problem never blocks the row)
      var lines = Object.keys(d).map(function (k) { return k + ': ' + d[k]; }).join('\n');
      MailApp.sendEmail(NOTIFY, 'CCA 2026 results (' + (d.code || '') + ') ' + (d.first_name || '') + ' ' + (d.surname || ''), lines + '\n\nDATA: ' + JSON.stringify(d));
    } catch (err) {}
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
function doGet() { return out({ ok: true, hello: 'CCA collector is running' }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

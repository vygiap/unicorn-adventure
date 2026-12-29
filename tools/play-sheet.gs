// Goes inside the private Google Sheet "Anna's unicorn game results" (Extensions, Apps Script), deployed as a web app.
// The game sends the play log of a day to the web app's address, and this writes it into the tabs Log and Days.
// It can only add results: opening the address shows nothing from the sheet. The address is the sending code, so it is
// never written in this public repository; it is typed into the game's Parents page and stays on that iPad.
var LOG = ['Date', 'Time', 'Kind', 'Name', 'Level', 'First try', 'Result', 'Question', 'Picked', 'Right answer', 'Seconds', 'Listened', 'Words tapped', 'Challenge', 'Came back', 'Minutes', 'Left early', 'Detail', 'Week', 'Log id'];
var DAYS = ['Date', 'Week', 'Version', 'Minutes', 'Answers', 'First try right', 'Chapters', 'Levels', 'Own sentences', 'Log id', 'Sent at'];
var DATE = /^\d{4}-\d\d-\d\d$/;

function doGet() { return out({ ok: true, says: 'This address only takes in results.' }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var x = JSON.parse(e.postData.contents);
    if (x.format !== 1 || !DATE.test(x.date) || !/^[a-z0-9]{8,20}$/.test(x.id) || !Array.isArray(x.rows) || x.rows.length > 1600) throw new Error('not a play log');
    lock.waitLock(20000);
    // a day is always sent whole, so the lines already here for that day from the same iPad are replaced
    replace(tab('Log', LOG), LOG.length, x.date, x.id, LOG.length, x.rows);
    if (x.day) replace(tab('Days', DAYS), DAYS.length, x.date, x.id, 10, [x.day.concat([Utilities.formatDate(new Date(), 'GMT', "yyyy-MM-dd HH:mm 'UTC'")])]);
    SpreadsheetApp.flush();
    return out({ ok: true, date: x.date, rows: x.rows.length });
  } catch (err) { return out({ ok: false, error: String(err.message || err) }); } finally { try { lock.releaseLock(); } catch (e2) {} }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function tab(name, head) {
  var b = SpreadsheetApp.getActiveSpreadsheet(), s = b.getSheetByName(name) || b.insertSheet(name);
  if (s.getLastRow() === 0) { s.getRange(1, 1, 1, head.length).setValues([head]); s.setFrozenRows(1); }
  return s;
}

// text stays text: nothing that is sent in can become a formula
function plain(v) { return typeof v === 'number' && isFinite(v) ? v : v === null || v === undefined || v === '' ? '' : "'" + String(v).slice(0, 2000); }

function replace(s, width, date, id, idCol, rows) {
  var last = s.getLastRow();
  if (last > 1) {
    var d = s.getRange(2, 1, last - 1, 1).getDisplayValues(), ids = s.getRange(2, idCol, last - 1, 1).getDisplayValues(), end = -1;
    // from the bottom up, whole runs of rows at a time
    for (var i = d.length - 1; i >= -1; i--) {
      var hit = i >= 0 && d[i][0] === date && ids[i][0] === id;
      if (hit && end < 0) end = i;
      if (!hit && end >= 0) {
        // a sheet must keep one row under the frozen heading
        if (s.getMaxRows() - (end - i) < 2) s.insertRowAfter(s.getMaxRows());
        s.deleteRows(i + 3, end - i); end = -1;
      }
    }
  }
  if (!rows.length) return;
  var at = s.getLastRow() + 1, need = at + rows.length - 1 - s.getMaxRows();
  if (need > 0) s.insertRowsAfter(s.getMaxRows(), need);
  s.getRange(at, 1, rows.length, width).setValues(rows.map(function (r) { var o = []; for (var c = 0; c < width; c++) o.push(plain(r[c])); return o; }));
}

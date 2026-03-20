/**
 * Pure Node.js Mekar FCU datasheet PDF parser.
 * Uses pdfjs-dist — no Python, no API key, completely free.
 * Extracts text using positional layout (Mekar PDFs have fixed column positions).
 */

async function parseMekarPDF(pdfBuffer) {
  // Dynamically import pdfjs-dist (ESM module)
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  
  const data = new Uint8Array(pdfBuffer);
  const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
  
  const results = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    results.push(parsePage(content.items, i));
  }
  return results;
}

function parsePage(items, pageNum) {
  // Build row map: group words by Y coordinate (bucket to ±5px)
  const rows = {};
  for (const item of items) {
    if (!item.str || !item.str.trim()) continue;
    const x = item.transform[4];
    const y = Math.round(792 - item.transform[5]);
    const bucket = Math.round(y / 5) * 5;
    if (!rows[bucket]) rows[bucket] = [];
    rows[bucket].push({ x, text: item.str.trim() });
  }
  for (const k of Object.keys(rows)) rows[k].sort((a, b) => a.x - b.x);

  // Get words on a row nearest to targetY
  function getRow(targetY, tol = 8) {
    for (const [k, words] of Object.entries(rows)) {
      if (Math.abs(parseInt(k) - targetY) <= tol) return words;
    }
    return [];
  }

  // Get words within an X range on a row
  function wordsInX(rowWords, xMin, xMax) {
    return rowWords.filter(w => w.x >= xMin && w.x <= xMax).map(w => w.text);
  }

  // Fixed row Y positions (pdfjs coordinate: 792 - pdfplumber_top)
  // Verified against actual Mekar FCU datasheet:
  const tagRow    = getRow(166);  // Unit Tag No
  const seriesRow = getRow(209);  // Unit Series + Coil Rows
  const typeRow   = getRow(224);  // Unit Type + Filter Type
  const modelRow  = getRow(239);  // Model No.
  const airRow    = getRow(281);  // Air Volume
  const powerRow  = getRow(500);  // Absorbed Power

  // Left value column: x 130-310
  // Right value column: x 445-530
  const unit_tag      = wordsInX(tagRow, 130, 310)[0] || '';
  const seriesWords   = wordsInX(seriesRow, 125, 310);
  const unit_series   = seriesWords.join(' ').split('Coil')[0].trim();
  const coilVal       = wordsInX(seriesRow, 440, 470)[0] || '';
  const coil_rows     = (coilVal.match(/\d+/) || [''])[0];
  const unit_type     = wordsInX(typeRow, 125, 310)[0] || '';
  const filterWords   = wordsInX(typeRow, 440, 530);
  const filter_type   = filterWords.slice(0, 2).join(' ');
  const model_no      = wordsInX(modelRow, 125, 310)[0] || '';
  const airStr        = wordsInX(airRow, 180, 260)[0] || '';
  const powerStr      = wordsInX(powerRow, 180, 260)[0] || '';

  return {
    page:           pageNum,
    unit_tag:       unit_tag,
    unit_series:    unit_series,
    model_no:       model_no,
    unit_type:      unit_type,
    coil_rows:      coil_rows,
    filter_type:    filter_type,
    air_volume:     parseFloat(airStr) || null,
    absorbed_power: parseFloat(powerStr) || null,
  };
}

module.exports = { parseMekarPDF };

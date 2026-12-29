// Saves markdown notes as a simple text PDF. The library is loaded only when it is needed.
export async function downloadNotesPdf(markdown, fileName) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 56;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  let y = margin;

  for (const raw of markdown.split("\n")) {
    if (/^\s*\|?[\s|:-]+\|?\s*$/.test(raw) && raw.includes("-")) continue; // table rule
    const level = raw.match(/^(#{1,6}) /)?.[1].length || 0;
    const text = raw
      .replace(/^#{1,6} /, "")
      .replace(/^(\s*)[-*] /, "$1•  ")
      .replace(/^\||\|$/g, "")
      .replace(/\|/g, "   |   ")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/`/g, "");
    const size = [11, 20, 15, 13][level] || 12;
    doc.setFont("helvetica", level ? "bold" : "normal").setFontSize(size);
    if (level) y += 8;
    for (const line of text.trim() ? doc.splitTextToSize(text, width) : [""]) {
      if (y > bottom) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += line ? size * 1.45 : 7;
    }
  }
  doc.save(fileName);
}

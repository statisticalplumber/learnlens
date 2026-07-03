/** Pulls [front, back] pairs out of quiz HTML (question block + <details> answer). */
export function extractFlashcards(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return [...doc.querySelectorAll("details")]
    .map((d) => {
      const scope = d.closest(".quiz") || d.parentElement || doc.body;
      const q = scope.cloneNode(true);
      q.querySelectorAll("details").forEach((x) => x.remove());
      q.querySelectorAll("li, p, ul, ol").forEach((x) => x.append(" ")); // keep options separated in plain text
      d.querySelector("summary")?.remove();
      const front = q.textContent.replace(/\s+/g, " ").trim();
      const back = d.textContent.replace(/\s+/g, " ").trim();
      return front && back ? [front, back] : null;
    })
    .filter(Boolean);
}

/** Anki-importable TSV (File → Import, fields separated by tab). */
export function toAnkiTsv(cards) {
  const rows = cards.map((pair) => pair.map((s) => s.replaceAll("\t", " ")).join("\t"));
  return ["#separator:tab", "#html:false", ...rows].join("\n");
}

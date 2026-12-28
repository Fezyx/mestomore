/**
 * Otevře vygenerované HTML papírů v nové kartě prohlížeče.
 * Slouží jen jako "tiskárna" na webu: `expo-print` tam totiž tiskne aktuální stránku appky,
 * kdežto tahle karta obsahuje rovnou naše A4 archy a tlačítko Tisk / uložit do PDF.
 * Vrací false, když prohlížeč novou kartu zablokoval (nebo když web neběží).
 */
export function openHtmlInNewTab(html: string): boolean {
  if (typeof window === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return false;
  }
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const opened = window.open(url, '_blank');
  if (!opened) {
    URL.revokeObjectURL(url);
    return false;
  }
  // URL necháme chvíli živou, ať se karta stihne načíst a zobrazit.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

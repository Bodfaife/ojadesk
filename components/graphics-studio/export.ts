/** Render the poster SVG to a 1080px PNG in the browser. */
export async function svgToPng(svg: SVGSVGElement): Promise<Blob> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", "1080"); copy.setAttribute("height", "1080");
  // An SVG drawn as an image cannot see page fonts, so embed the Manrope faces.
  let css = "";
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        if (!(rule instanceof CSSFontFaceRule) || !rule.cssText.includes("Manrope") || !/latin/.test(rule.cssText)) continue;
        const url = rule.cssText.match(/url\("?([^")]+)"?\)/)?.[1];
        if (!url) continue;
        const data = url.startsWith("data:") ? url : await fetch(new URL(url, sheet.href ?? location.href)).then((r) => r.blob()).then((b) => new Promise<string>((ok) => { const f = new FileReader(); f.onload = () => ok(String(f.result)); f.readAsDataURL(b); }));
        css += rule.cssText.replace(/src:[^;]+;/, `src:url(${data}) format("woff2");`);
      }
    } catch {}
  }
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style"); style.textContent = css; copy.prepend(style);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  await img.decode();
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1080;
  canvas.getContext("2d")!.drawImage(img, 0, 0, 1080, 1080);
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("export failed"))), "image/png"));
}

/** Save a file. Inside a hosted preview the viewer provides its own save dialog; elsewhere use a normal download. */
export async function saveFile(blob: Blob, filename: string) {
  const host = (window as unknown as { claude?: { use?: (n: string) => Promise<{ save(r: { filename: string; data: Blob }): Promise<unknown> } | null> } }).claude;
  const downloads = await host?.use?.("downloads");
  if (downloads) return void (await downloads.save({ filename, data: blob }));
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}

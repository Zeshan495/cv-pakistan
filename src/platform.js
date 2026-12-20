// Platform bridge: one save() API for Web, Electron (Mac/Win/Linux) and Android (Capacitor).
import { Capacitor } from '@capacitor/core';

export const isElectron = () => typeof window !== 'undefined' && !!window.cvDesktop;
export const isNative = () => Capacitor?.isNativePlatform?.() === true;
export const platformName = () => (isElectron() ? window.cvDesktop.platform : isNative() ? Capacitor.getPlatform() : 'web');

async function blobToBase64(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Save a Blob with a filename. Returns a short human message. */
export async function saveFile(blob, filename) {
  if (isElectron()) {
    const data = new Uint8Array(await blob.arrayBuffer());
    const res = await window.cvDesktop.saveFile(filename, data);
    return res?.canceled ? null : `Saved to ${res.path}`;
  }
  if (isNative()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const data = await blobToBase64(blob);
    // Documents is user-visible on Android; fall back to cache if not permitted.
    let written;
    try {
      written = await Filesystem.writeFile({ path: `CV Pakistan/${filename}`, data, directory: Directory.Documents, recursive: true });
    } catch {
      written = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache, recursive: true });
    }
    try { await Share.share({ title: filename, url: written.uri, dialogTitle: 'Share or save your CV' }); } catch { /* user closed share sheet */ }
    return `Saved ${filename}`;
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return `Downloaded ${filename}`;
}

/** Vector, text-selectable PDF of the designed template (desktop: native Chromium printToPDF). */
export async function desktopPrintToPdf(html, filename) {
  const res = await window.cvDesktop.printToPdf(html, filename);
  return res?.canceled ? null : `Saved to ${res.path}`;
}

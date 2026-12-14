/** Writes text to the clipboard, with the old execCommand path for clients without the async API. */
export function copyText(text: string): Promise<void> {
  const legacy = () =>
    new Promise<void>((resolve, reject) => {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        resolve();
      } catch (e) {
        reject(e);
      }
    });
  // The async API can exist but still reject (permissions, no user gesture); fall back rather than
  // silently failing, since these are the buttons users press when something is broken.
  return navigator.clipboard?.writeText ? navigator.clipboard.writeText(text).catch(legacy) : legacy();
}

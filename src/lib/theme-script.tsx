/**
 * Sets light or dark mode before the first paint, so a page never flashes in the wrong one. Put it in
 * <head>, and add `suppressHydrationWarning` to <html>. Use the same values as in the provider.
 */
export function ThemeScript({
  defaultTheme = "system",
  storageKey = "yetric-ui-theme",
  nonce,
}: {
  defaultTheme?: "light" | "dark" | "system";
  storageKey?: string;
  nonce?: string;
}) {
  const args = [storageKey, defaultTheme].map((v) => JSON.stringify(v).replace(/</g, "\\u003c"));
  const code = `(function(k,d){var t;try{t=localStorage.getItem(k)}catch(e){}t=t||d;if(t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")})(${args.join(",")})`;
  return (
    <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />
  );
}

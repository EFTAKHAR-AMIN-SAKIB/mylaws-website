// Runs before first paint: sets <html lang> from ?lang= or the saved choice, and hides the page only when it
// will switch to Bangla after hydration (AppContext removes `lang-pending`; CSS reveals it after 3 s anyway).
// The CSP (src/lib/csp.ts) allows inline scripts for now; see that file for why.
export const LANG_BOOT_SCRIPT =
  "(function(){try{var q=new URLSearchParams(location.search).get('lang');var l=q==='bn'||q==='en'?q:localStorage.getItem('mylaws_lang_v2');if(l==='bn'){var d=document.documentElement;d.lang='bn';d.classList.add('lang-pending');}}catch(e){}})();";

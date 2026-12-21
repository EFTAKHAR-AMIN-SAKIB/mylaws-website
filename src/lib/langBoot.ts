// Runs before first paint. Pages are rendered in Bangla, the default for a first visit; when ?lang= or the
// saved choice is English, it sets <html lang> and hides the page until AppContext has switched it
// (AppContext removes `lang-pending`; CSS reveals it after 3 s anyway).
// The CSP (src/lib/csp.ts) allows inline scripts for now; see that file for why.
export const LANG_BOOT_SCRIPT =
  "(function(){try{var q=new URLSearchParams(location.search).get('lang');var l=q==='bn'||q==='en'?q:localStorage.getItem('mylaws_lang_v2');if(l==='en'){var d=document.documentElement;d.lang='en';d.classList.add('lang-pending');}}catch(e){}})();";

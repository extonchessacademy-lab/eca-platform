/** Runs before paint so a saved light theme does not flash dark. Pairs with ThemeToggle. */
export const THEME_INIT = `try{if(localStorage.getItem("eca-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "vi";
const KEY = "academy.lang";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  // English for a first visit. After that the choice is remembered, so a reload keeps it (owner 2026-12-12). A ?lang=vi or ?lang=en link wins.
  const [lang, setLang] = useState<Lang>(() => {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "vi" || q === "en") return q;
    try { return localStorage.getItem(KEY) === "vi" ? "vi" : "en"; } catch { return "en"; }
  });
  useEffect(() => {
    try { localStorage.setItem(KEY, lang); } catch { /* private mode: not remembered */ }
    document.documentElement.lang = lang;
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
/** t("English", "Tiếng Việt") */
export const useT = () => { const { lang } = useLang(); return (en: string, vi: string) => (lang === "vi" ? vi : en); };

/** EN/VI switch: page-colored pill, EN left, VI right; chosen = black with white text, other = muted. */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <button className="sw-link" type="button" lang={lang === "en" ? "vi" : "en"} onClick={() => setLang(lang === "en" ? "vi" : "en")}>
      {lang === "en" ? "Tiếng Việt" : "English"}
    </button>
  );
}

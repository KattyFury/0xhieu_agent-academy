import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "vi";
const KEY = "academy.lang";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  // English by default on every visit (owner). Vietnamese only via the switch or a ?lang=vi link; the choice is not remembered.
  const [lang, setLang] = useState<Lang>(() => (new URLSearchParams(location.search).get("lang") === "vi" ? "vi" : "en"));
  useEffect(() => { localStorage.removeItem(KEY); document.documentElement.lang = lang; }, [lang]);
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

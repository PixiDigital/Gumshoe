import type { LearnLang } from "@/lib/learn-lang";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { hu } from "./hu";
import { pt } from "./pt";
import { ru } from "./ru";
import { sl } from "./sl";
import { sr } from "./sr";
import { tr } from "./tr";
import type { LearnText } from "./types";
import { uk } from "./uk";
import { vi } from "./vi";
import { zh } from "./zh";

const TEXT: Record<LearnLang, LearnText> = { en, sr, de, fr, es, pt, zh, hu, sl, tr, vi, ru, uk };

export function learnText(lang: LearnLang): LearnText {
  return TEXT[lang] ?? en;
}

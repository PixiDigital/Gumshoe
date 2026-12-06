import "server-only";
import { cookies } from "next/headers";
import { isLearnLang, LEARN_LANG_COOKIE, type LearnLang } from "./learn-lang";

/** The visitor's Learn language from the cookie; chosen is false until they pick one. */
export async function getLearnLang(): Promise<{ lang: LearnLang; chosen: boolean }> {
  const v = (await cookies()).get(LEARN_LANG_COOKIE)?.value;
  return isLearnLang(v) ? { lang: v, chosen: true } : { lang: "en", chosen: false };
}

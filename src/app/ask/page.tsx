import { redirect } from "next/navigation";

/** Ask Gumshoe is a chat window on every page now; old links land on the home page. */
export default function AskPage() {
  redirect("/");
}

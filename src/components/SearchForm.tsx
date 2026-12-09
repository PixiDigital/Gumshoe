"use client";

import { IconSearch } from "./Icons";
import { useWalletSession } from "./wallet/WalletProvider";

export function SearchForm({ defaultValue = "", large = false }: { defaultValue?: string; large?: boolean }) {
  const id = large ? "q-hero" : "q";
  const { session, openConnect } = useWalletSession();
  // Without a wallet a few free checks a day are allowed; once they are used, the next step is connecting one.
  // While the session is still loading, the server-side gate decides.
  const locked = session !== null && !session.wallet && session.freeLeft <= 0;
  return (
    <form
      className={`search${large ? " search-lg" : ""}`}
      action="/check"
      method="get"
      role="search"
      onSubmit={(e) => {
        if (locked) {
          e.preventDefault();
          openConnect();
        }
      }}
    >
      <label htmlFor={id} className="sr-only">
        Token address or ticker
      </label>
      <div className="search-field">
        <IconSearch size={large ? 20 : 17} />
        <input
          id={id}
          name="q"
          defaultValue={defaultValue}
          placeholder={large ? (locked ? "Connect a wallet to check tokens" : "Paste a token address or ticker") : "Token address or ticker"}
          autoComplete="off"
          spellCheck={false}
          maxLength={64}
          required={!locked}
        />
      </div>
      <button type="submit" className="btn btn-primary">
        {locked && large ? "Connect" : "Check"}
      </button>
    </form>
  );
}

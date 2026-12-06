import { Footer, Header } from "@/components/Chrome";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container page" style={{ maxWidth: 760 }}>
        <div className="notice" role="status">
          We could not find this token on Solana. Check that you pasted the full token address (the mint), not a wallet or pool address.
        </div>
      </main>
      <Footer />
    </>
  );
}

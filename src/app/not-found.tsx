import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container page">
        <section className="panel gate" aria-labelledby="nf-title">
          <p className="label">404</p>
          <h1 id="nf-title" className="display">
            Nothing to find here
          </h1>
          <p className="muted">This page does not exist, or the address in the link is not a valid Solana address.</p>
          <div className="actions">
            <Link className="btn btn-primary" href="/">
              Back to Gumshoe
            </Link>
            <Link className="btn" href="/terminal">
              Open Terminal
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

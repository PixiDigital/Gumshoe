import assert from "node:assert/strict";
import { test } from "node:test";
import { getAddressFromPublicKey } from "@solana/kit";
import { createSessionToken, readSessionToken } from "./session";
import { issueChallenge, verifyChallenge } from "./siws";
import { addCredits, FREE_PER_DAY, GUEST_FREE_PER_DAY, freeLeft, isPaid, markPaid, meterTokenView } from "../meter";

// A throwaway Ed25519 key that lives only inside this test process (no funds, never stored).
async function testSigner() {
  const pair = (await crypto.subtle.generateKey("Ed25519", false, ["sign", "verify"])) as CryptoKeyPair;
  const address = await getAddressFromPublicKey(pair.publicKey);
  const sign = async (text: string) => Buffer.from(await crypto.subtle.sign("Ed25519", pair.privateKey, new TextEncoder().encode(text))).toString("base64");
  return { address, sign };
}

test("sign-in: valid signature is accepted once", async () => {
  const w = await testSigner();
  const { nonce, message } = await issueChallenge(w.address, "gumshoe.test");
  assert.match(message, /does not send a transaction/);
  const signature = await w.sign(message);
  assert.equal(await verifyChallenge({ wallet: w.address, nonce, signature }), w.address);
  // replay of the same nonce fails
  assert.equal(await verifyChallenge({ wallet: w.address, nonce, signature }), null);
});

test("sign-in: signature from another wallet is rejected", async () => {
  const victim = await testSigner();
  const attacker = await testSigner();
  const { nonce, message } = await issueChallenge(victim.address, "gumshoe.test");
  assert.equal(await verifyChallenge({ wallet: victim.address, nonce, signature: await attacker.sign(message) }), null);
});

test("sign-in: tampered message or wrong wallet is rejected", async () => {
  const w = await testSigner();
  const other = await testSigner();
  const a = await issueChallenge(w.address, "gumshoe.test");
  assert.equal(await verifyChallenge({ wallet: w.address, nonce: a.nonce, signature: await w.sign(a.message + " ") }), null);
  const b = await issueChallenge(w.address, "gumshoe.test");
  assert.equal(await verifyChallenge({ wallet: other.address, nonce: b.nonce, signature: await w.sign(b.message) }), null);
  assert.equal(await verifyChallenge({ wallet: w.address, nonce: "not-a-nonce", signature: "AAAA" }), null);
});

test("session token: round trip, tamper and expiry", () => {
  const wallet = "So11111111111111111111111111111111111111112";
  const token = createSessionToken(wallet);
  assert.equal(readSessionToken(token), wallet);
  const [payload, mac] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ w: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU", exp: Date.now() + 1e9 })).toString("base64url");
  assert.equal(readSessionToken(`${forged}.${mac}`), null);
  // Change the first signature character to a different one (never the same letter).
  const flipped = (mac[0] === "A" ? "B" : "A") + mac.slice(1);
  assert.equal(readSessionToken(`${payload}.${flipped}`), null);
  assert.equal(readSessionToken(token, Date.now() + 8 * 86_400_000), null);
  assert.equal(readSessionToken(undefined), null);
});

test("meter: no wallet gets 3 free a day per IP, repeats are free, then a wallet is needed", async () => {
  const anon = { wallet: null, ip: "ip-meter-1" };
  for (let i = 0; i < GUEST_FREE_PER_DAY; i++) assert.equal((await meterTokenView(anon, `g${i}`)).ok, true);
  assert.equal((await meterTokenView(anon, "g0")).ok && "repeat", "repeat");
  const blocked = await meterTokenView(anon, "tok0");
  assert.equal(!blocked.ok && blocked.reason, "sign_in");
  assert.equal(await freeLeft(anon), 0);
  // Another IP still gets its own free checks.
  assert.equal((await meterTokenView({ wallet: null, ip: "ip-meter-1b" }, "tok0")).ok, true);
});

test("meter: wallet gets 5 free a day, repeats are free, then credits", async () => {

  const signedIn = { wallet: "So11111111111111111111111111111111111111112", ip: "ip-meter-2" };
  for (let i = 0; i < FREE_PER_DAY; i++) assert.equal((await meterTokenView(signedIn, `w${i}`)).ok, true);
  assert.equal((await meterTokenView(signedIn, "w0")).ok && "repeat", "repeat");
  const noCredits = await meterTokenView(signedIn, "wX");
  assert.equal(!noCredits.ok && noCredits.reason, "no_credits");
  await addCredits(signedIn.wallet, 2);
  const paid = await meterTokenView(signedIn, "wX");
  assert.equal(paid.ok && paid.via, "credit");
  assert.equal(paid.credits, 1);
});

test("paid plan flag is set only after a purchase", async () => {
  const w = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
  assert.equal(await isPaid(w), false);
  assert.equal(await isPaid(null), false);
  await markPaid(w);
  assert.equal(await isPaid(w), true);
});

test("meter: new wallets from one IP cannot farm unlimited free checks", async () => {
  let allowed = 0;
  for (let w = 0; w < 6; w++) {
    const viewer = { wallet: `wallet-${w}`, ip: "ip-farm" };
    for (let i = 0; i < FREE_PER_DAY; i++) if ((await meterTokenView(viewer, `f${w}-${i}`)).ok) allowed++;
  }
  assert.equal(allowed, 15);
});

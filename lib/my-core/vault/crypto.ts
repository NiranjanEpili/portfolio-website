// My Core - Vault Encryption Layer
// Envelope encryption architecture:
//   1. A random 256-bit Data Encryption Key (DEK) is generated per user
//   2. The DEK is encrypted with a Key Encryption Key (KEK) derived from
//      the user's Firebase UID via PBKDF2 (100k iterations, SHA-256)
//   3. Each vault field is encrypted with AES-GCM using the DEK
//   4. Each encryption uses a unique random 12-byte IV
//
// Firestore stores only ciphertext. The DEK never leaves the client
// unencrypted, and the KEK is never stored anywhere.

const PBKDF2_ITERATIONS = 100_000;
const KEY_LENGTH_BITS = 256;
const IV_LENGTH = 12;

function toBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

async function deriveKEK(uid: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(uid),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: KEY_LENGTH_BITS },
    false,
    ["encrypt", "decrypt"]
  );
}

async function generateDEK(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: "AES-GCM", length: KEY_LENGTH_BITS },
    true,
    ["encrypt", "decrypt"]
  );
}

async function exportDEK(dek: CryptoKey): Promise<Uint8Array> {
  const raw = await crypto.subtle.exportKey("raw", dek);
  return new Uint8Array(raw);
}

async function importDEK(raw: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    raw as BufferSource,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptString(dek: CryptoKey, plaintext: string): Promise<string> {
  const iv = randomBytes(IV_LENGTH);
  const encoder = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    dek,
    encoder.encode(plaintext)
  );
  return `${toBase64(iv)}:${toBase64(ciphertext)}`;
}

async function decryptString(dek: CryptoKey, ciphertext: string): Promise<string> {
  const [ivB64, dataB64] = ciphertext.split(":");
  if (!ivB64 || !dataB64) {
    throw new Error("Invalid ciphertext format");
  }
  const iv = fromBase64(ivB64);
  const data = fromBase64(dataB64);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    dek,
    data as BufferSource
  );
  return new TextDecoder().decode(plaintext);
}

// Public API

export interface VaultKeyMaterial {
  salt: string;
  iterations: number;
  encryptedDataKey: string;
}

export async function createVaultKey(uid: string): Promise<VaultKeyMaterial> {
  const salt = randomBytes(16);
  const iterations = PBKDF2_ITERATIONS;
  const kek = await deriveKEK(uid, salt, iterations);
  const dek = await generateDEK();
  const rawDek = await exportDEK(dek);

  const iv = randomBytes(IV_LENGTH);
  const wrapped = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    kek,
    rawDek as BufferSource
  );

  return {
    salt: toBase64(salt),
    iterations,
    encryptedDataKey: `${toBase64(iv)}:${toBase64(wrapped)}`,
  };
}

export async function unwrapVaultKey(uid: string, keyMaterial: VaultKeyMaterial): Promise<CryptoKey> {
  const salt = fromBase64(keyMaterial.salt);
  const kek = await deriveKEK(uid, salt, keyMaterial.iterations);

  const [ivB64, dataB64] = keyMaterial.encryptedDataKey.split(":");
  if (!ivB64 || !dataB64) {
    throw new Error("Invalid encrypted data key format");
  }

  const iv = fromBase64(ivB64);
  const wrapped = fromBase64(dataB64);
  const rawDek = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    kek,
    wrapped as BufferSource
  );

  return importDEK(new Uint8Array(rawDek));
}

export async function encryptVaultField(dek: CryptoKey, plaintext: string): Promise<string> {
  return encryptString(dek, plaintext);
}

export async function decryptVaultField(dek: CryptoKey, ciphertext: string): Promise<string> {
  return decryptString(dek, ciphertext);
}

export function generatePassword(length = 20): string {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const symbols = "!@#$%^&*()-_=+[]{};:,.<>?";
  const all = upper + lower + digits + symbols;

  const bytes = randomBytes(length);
  let password = "";

  password += upper[bytes[0] % upper.length];
  password += lower[bytes[1] % lower.length];
  password += digits[bytes[2] % digits.length];
  password += symbols[bytes[3] % symbols.length];

  for (let i = 4; i < length; i++) {
    password += all[bytes[i] % all.length];
  }

  const arr = password.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = bytes[(i + 4) % bytes.length] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr.join("");
}
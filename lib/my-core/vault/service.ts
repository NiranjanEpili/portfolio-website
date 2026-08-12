"use client";

// My Core - Vault Service
// Handles vault key lifecycle and encrypted item CRUD.

import {
  collection,
  doc,
  getDoc,
  setDoc,
  query,
  orderBy,
  limit,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  createVaultKey,
  unwrapVaultKey,
  encryptVaultField,
  decryptVaultField,
  VaultKeyMaterial,
} from "./crypto";
import type { VaultItem, VaultKeyDocument, VaultCategory } from "@/lib/my-core/types";

// ─── Key Management ───────────────────────────────────────

export async function getVaultKeyMaterial(uid: string): Promise<VaultKeyMaterial | null> {
  const ref = doc(db, "users", uid, "vaultKeys", "main");
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as VaultKeyDocument;
  return {
    salt: data.salt,
    iterations: data.iterations,
    encryptedDataKey: data.encryptedDataKey,
  };
}

export async function initializeVault(uid: string): Promise<VaultKeyMaterial> {
  const existing = await getVaultKeyMaterial(uid);
  if (existing) return existing;

  const keyMaterial = await createVaultKey(uid);
  await setDoc(doc(db, "users", uid, "vaultKeys", "main"), {
    ...keyMaterial,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return keyMaterial;
}

export async function getVaultDEK(uid: string): Promise<CryptoKey> {
  const keyMaterial = await getVaultKeyMaterial(uid);
  if (!keyMaterial) {
    throw new Error("Vault not initialized");
  }
  return unwrapVaultKey(uid, keyMaterial);
}

// ─── Item Operations ──────────────────────────────────────

export interface VaultItemInput {
  name: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  category: VaultCategory;
  tags: string[];
}

export async function createVaultItem(
  uid: string,
  dek: CryptoKey,
  input: VaultItemInput
): Promise<string> {
  const [nameCiphertext, usernameCiphertext, passwordCiphertext, urlCiphertext, notesCiphertext] =
    await Promise.all([
      encryptVaultField(dek, input.name),
      encryptVaultField(dek, input.username),
      encryptVaultField(dek, input.password),
      encryptVaultField(dek, input.url),
      encryptVaultField(dek, input.notes),
    ]);

  const ref = await addDoc(collection(db, "users", uid, "vault"), {
    nameCiphertext,
    usernameCiphertext,
    passwordCiphertext,
    urlCiphertext,
    notesCiphertext,
    category: input.category,
    tags: input.tags,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateVaultItem(
  uid: string,
  itemId: string,
  dek: CryptoKey,
  input: VaultItemInput
): Promise<void> {
  const [nameCiphertext, usernameCiphertext, passwordCiphertext, urlCiphertext, notesCiphertext] =
    await Promise.all([
      encryptVaultField(dek, input.name),
      encryptVaultField(dek, input.username),
      encryptVaultField(dek, input.password),
      encryptVaultField(dek, input.url),
      encryptVaultField(dek, input.notes),
    ]);

  await updateDoc(doc(db, "users", uid, "vault", itemId), {
    nameCiphertext,
    usernameCiphertext,
    passwordCiphertext,
    urlCiphertext,
    notesCiphertext,
    category: input.category,
    tags: input.tags,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteVaultItem(uid: string, itemId: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "vault", itemId));
}

export async function listVaultItems(uid: string): Promise<VaultItem[]> {
  const q = query(
    collection(db, "users", uid, "vault"),
    orderBy("createdAt", "desc"),
    limit(200)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as VaultItem);
}

export async function recordVaultAccess(uid: string, itemId: string): Promise<void> {
  await updateDoc(doc(db, "users", uid, "vault", itemId), {
    lastAccessedAt: serverTimestamp(),
  });
}

// ─── Decryption helpers ───────────────────────────────────

export interface DecryptedVaultItem {
  id: string;
  name: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  category: VaultCategory;
  tags: string[];
  lastAccessedAt?: Date | null;
}

export async function decryptVaultItem(
  dek: CryptoKey,
  item: VaultItem
): Promise<DecryptedVaultItem> {
  const [name, username, password, url, notes] = await Promise.all([
    decryptVaultField(dek, item.nameCiphertext),
    decryptVaultField(dek, item.usernameCiphertext),
    decryptVaultField(dek, item.passwordCiphertext),
    decryptVaultField(dek, item.urlCiphertext),
    decryptVaultField(dek, item.notesCiphertext),
  ]);

  return {
    id: item.id,
    name,
    username,
    password,
    url,
    notes,
    category: item.category,
    tags: item.tags,
    lastAccessedAt: item.lastAccessedAt
      ? new Date((item.lastAccessedAt as any).seconds * 1000)
      : null,
  };
}
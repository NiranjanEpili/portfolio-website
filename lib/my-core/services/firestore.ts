"use client";

// My Core - Firestore Data Access Layer
// All reads/writes are user-scoped under users/{uid}/...
// Uses server timestamps, pagination, and indexed queries.

import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  QueryConstraint,
  addDoc,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Collection helpers

export function userCollection(uid: string, subcollection: string) {
  return collection(db, "users", uid, subcollection);
}

export function userDoc(uid: string, subcollection: string, docId: string) {
  return doc(db, "users", uid, subcollection, docId);
}

// Generic CRUD

export async function createDocument<T extends { id?: string }>(
  uid: string,
  subcollection: string,
  data: Omit<T, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(userCollection(uid, subcollection), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function createDocumentWithId<T extends { id?: string }>(
  uid: string,
  subcollection: string,
  docId: string,
  data: Omit<T, "id" | "createdAt" | "updatedAt">
): Promise<void> {
  await setDoc(userDoc(uid, subcollection, docId), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateDocument(
  uid: string,
  subcollection: string,
  docId: string,
  data: Partial<Record<string, unknown>>
): Promise<void> {
  await updateDoc(userDoc(uid, subcollection, docId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocument(
  uid: string,
  subcollection: string,
  docId: string
): Promise<void> {
  await deleteDoc(userDoc(uid, subcollection, docId));
}

export async function getDocument<T>(
  uid: string,
  subcollection: string,
  docId: string
): Promise<T | null> {
  const snap = await getDoc(userDoc(uid, subcollection, docId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as T;
}

// Query helpers

export interface QueryOptions {
  where?: { field: string; op: "==" | "!=" | ">" | ">=" | "<" | "<=" | "array-contains" | "in"; value: unknown }[];
  orderBy?: { field: string; direction: "asc" | "desc" };
  limit?: number;
  startAfter?: unknown;
}

export async function queryDocuments<T>(
  uid: string,
  subcollection: string,
  options: QueryOptions = {}
): Promise<T[]> {
  const constraints: QueryConstraint[] = [];

  if (options.where) {
    for (const w of options.where) {
      constraints.push(where(w.field, w.op, w.value));
    }
  }

  if (options.orderBy) {
    constraints.push(orderBy(options.orderBy.field, options.orderBy.direction));
  }

  if (options.limit) {
    constraints.push(limit(options.limit));
  }

  if (options.startAfter) {
    constraints.push(startAfter(options.startAfter));
  }

  const q = query(userCollection(uid, subcollection), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
}

// Realtime subscription helper

export function subscribeToCollection<T>(
  uid: string,
  subcollection: string,
  callback: (items: T[]) => void,
  options: QueryOptions = {}
): Unsubscribe {
  const constraints: QueryConstraint[] = [];

  if (options.where) {
    for (const w of options.where) {
      constraints.push(where(w.field, w.op, w.value));
    }
  }

  if (options.orderBy) {
    constraints.push(orderBy(options.orderBy.field, options.orderBy.direction));
  }

  if (options.limit) {
    constraints.push(limit(options.limit));
  }

  const q = query(collection(db, "users", uid, subcollection), ...constraints);
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
    callback(items);
  });
}

// Timestamp helpers

export function toDate(value: Timestamp | Date | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (value instanceof Timestamp) return value.toDate();
  if (typeof value === "object" && "seconds" in value) {
    return new Date((value as Timestamp).seconds * 1000);
  }
  return null;
}

export function now(): Date {
  return new Date();
}

// Activity log

export async function logActivity(
  uid: string,
  action: string,
  detail?: string,
  entityType?: string,
  entityId?: string
): Promise<void> {
  try {
    await addDoc(userCollection(uid, "activity"), {
      action,
      detail,
      entityType,
      entityId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // Activity logging should never break the main flow
    console.error("Failed to log activity:", error);
  }
}
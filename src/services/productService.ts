import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { DRESS_TYPES, DressType, NewProductInput, Product } from '../types/product';

const PRODUCTS_COLLECTION = 'products';
const MAX_IMAGE_URL_LENGTH = 900_000;
const MAX_PRICE = 10_000_000;
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function normalizeDressType(value: unknown): DressType {
  if (typeof value === 'string' && (DRESS_TYPES as readonly string[]).includes(value)) {
    return value as DressType;
  }
  return 'Other';
}

export function subscribeToProducts(
  onUpdate: (products: Product[]) => void,
  onError: (error: Error) => void
): () => void {
  const productsQuery = query(
    collection(db, PRODUCTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const items: Product[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
          dressType: normalizeDressType(data.dressType),
          price: typeof data.price === 'number' && Number.isFinite(data.price) ? data.price : 0,
          createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
        };
      });
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
      } catch (wrappedError) {
        onError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
      }
    }
  );
}

export async function addProduct(input: NewProductInput): Promise<string> {
  const trimmedUrl = input.imageUrl.trim();
  if (!trimmedUrl || trimmedUrl.length > MAX_IMAGE_URL_LENGTH) {
    throw new Error('Image URL or photo data exceeds the maximum allowed size.');
  }
  if (!(DRESS_TYPES as readonly string[]).includes(input.dressType)) {
    throw new Error('Please choose a valid dress type.');
  }
  if (!Number.isFinite(input.price) || input.price <= 0 || input.price > MAX_PRICE) {
    throw new Error('Price must be between ₹1 and ₹1,00,00,000.');
  }

  try {
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      imageUrl: trimmedUrl,
      dressType: input.dressType,
      price: input.price,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PRODUCTS_COLLECTION);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  if (!productId || productId.length > 128 || !VALID_ID_REGEX.test(productId)) {
    throw new Error('Invalid product identifier.');
  }

  const targetPath = `${PRODUCTS_COLLECTION}/${productId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, targetPath);
  }
}

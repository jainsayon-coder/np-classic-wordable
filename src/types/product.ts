export const DRESS_TYPES = [
  'Shirt',
  'T-Shirt',
  'Jeans',
  'Trousers',
  'Kurta',
  'Kurti',
  'Saree',
  'Suit',
  'Jacket',
  'Hoodie',
  'Dress',
  'Other',
] as const;

export type DressType = (typeof DRESS_TYPES)[number];

export interface Product {
  id: string;
  imageUrl: string;
  dressType: DressType;
  price: number;
  createdAt: string;
}

export interface NewProductInput {
  imageUrl: string;
  dressType: DressType;
  price: number;
}

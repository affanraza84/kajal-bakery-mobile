export interface ServerCartItem {
  productId: string;
  legacyId?: number;
  name: string;
  slug: string;
  priceInPaise: number;
  priceInRupees: number;
  image: string;
  quantity: number;
}

export interface ServerCart {
  items: ServerCartItem[];
  subtotalInPaise: number;
  itemCount: number;
}

export interface CartMutationItemInput {
  productId: string;
  quantity: number;
}

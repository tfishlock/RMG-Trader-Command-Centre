
export type Category = "Protein" | "Stockfeed";
export type InventoryStatus = "AVAILABLE" | "RESERVED" | "SOLD";
export type ClaimStatus = "ACTIVE" | "EXPIRED" | "COMPLETED";
export type TradeStatus = "PENDING" | "CONFIRMED" | "SETTLED";

export interface Inventory {
  id: string;
  productName: string;
  category: Category;
  supplierId: string;
  supplierName: string;
  quantityMt: number;
  pricePerMt: number;
  location: string;
  expiryDate: Date;
  status: InventoryStatus;
  reservedBy?: string;
  reservedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface BuyerWant {
  id: string;
  buyerId: string;
  buyerName: string;
  productName: string;
  maxPricePerMt: number;
  minQuantityMt?: number;
  locationPreference?: string;
  active: boolean;
}

export interface Claim {
  id: string;
  inventoryId: string;
  userId: string;
  claimedAt: Date;
  expiresAt: Date;
  status: ClaimStatus;
}

export interface Trade {
  id: string;
  buyerId: string;
  inventoryId: string;
  traderId: string;
  finalPricePerMt: number;
  quantityMt: number;
  deliveryDate: string;
  confirmationMediaUrl?: string;
  status: TradeStatus;
}

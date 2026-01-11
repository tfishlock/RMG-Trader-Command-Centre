
import { Inventory, BuyerWant } from './types';

export const CURRENT_USER_ID = "trader_001";

export const MOCK_INVENTORY: Inventory[] = [
  {
    id: "inv_1",
    productName: "Soybean Meal 46%",
    category: "Protein",
    supplierId: "sup_1",
    supplierName: "Global Agri Corp",
    quantityMt: 500,
    pricePerMt: 415,
    location: "Port of Brisbane",
    expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 2), // 2 hours
    status: "AVAILABLE",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "inv_2",
    productName: "Canola Meal",
    category: "Protein",
    supplierId: "sup_2",
    supplierName: "Viterra",
    quantityMt: 250,
    pricePerMt: 385,
    location: "Melbourne Terminal",
    expiryDate: new Date(Date.now() + 1000 * 60 * 30), // 30 mins
    status: "AVAILABLE",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "inv_3",
    productName: "Barley ASW",
    category: "Stockfeed",
    supplierId: "sup_3",
    supplierName: "GrainCorp",
    quantityMt: 1200,
    pricePerMt: 295,
    location: "Newcastle Silos",
    expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24), // 1 day
    status: "RESERVED",
    reservedBy: "trader_002",
    reservedUntil: new Date(Date.now() + 1000 * 60 * 12),
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "inv_4",
    productName: "Wheat H2",
    category: "Stockfeed",
    supplierId: "sup_1",
    supplierName: "Global Agri Corp",
    quantityMt: 80,
    pricePerMt: 340,
    location: "Port Adelaide",
    expiryDate: new Date(Date.now() + 1000 * 60 * 5), // 5 mins
    status: "AVAILABLE",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export const MOCK_BUYER_WANTS: BuyerWant[] = [
  {
    id: "want_1",
    buyerId: "buyer_abc",
    buyerName: "Heritage Feeds",
    productName: "Soybean Meal 46%",
    maxPricePerMt: 420,
    minQuantityMt: 100,
    active: true
  },
  {
    id: "want_2",
    buyerId: "buyer_xyz",
    buyerName: "Rural Stockfeeds",
    productName: "Wheat H2",
    maxPricePerMt: 350,
    minQuantityMt: 50,
    active: true
  }
];

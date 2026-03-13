import { mockSeeds } from "./data";

const STORAGE_KEY = "commerceiq-mock-db";

const resourceConfig = {
  products: { prefix: "PRD-", start: 1001 },
  orders: { prefix: "ORD-", start: 3022 },
  customers: { prefix: "CUS-", start: 107 },
  inventory: { prefix: "INV-", start: 206 },
  transfers: { prefix: "TRF-", start: 604 },
  discounts: { prefix: "DSC-", start: 105 },
  campaigns: { prefix: "CMP-", start: 704 },
  reviews: { prefix: "REV-", start: 505 },
  categories: { prefix: "CAT-", start: 305 },
  refunds: { prefix: "RFD-", start: 405 },
  customerDeposits: { prefix: "DEP-", start: 507 },
  claims: { prefix: "CLM-", start: 804 },
  settings: { prefix: "SET-", start: 5 },
  accounting: { prefix: "ACC-", start: 905 },
  contentEntries: { prefix: "CNT-", start: 205 },
  users: { prefix: "USR-", start: 7 },
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function withSeedBackfill(db) {
  const nextDb = { ...db };

  Object.entries(mockSeeds).forEach(([key, value]) => {
    if (!(key in nextDb)) {
      nextDb[key] = clone(value);
    }
  });

  return nextDb;
}

function readDb() {
  if (typeof window === "undefined") {
    return clone(mockSeeds);
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSeeds));
    return clone(mockSeeds);
  }

  try {
    const parsed = JSON.parse(stored);
    const merged = withSeedBackfill(parsed);
    if (JSON.stringify(parsed) !== JSON.stringify(merged)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSeeds));
    return clone(mockSeeds);
  }
}

function writeDb(db) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function withDelay(result) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(clone(result)), 220);
  });
}

function nextId(resource, items) {
  const config = resourceConfig[resource];
  if (!config) {
    return crypto.randomUUID();
  }

  const highest = items.reduce((max, item) => {
    const rawValue = String(item.id ?? "").replace(config.prefix, "");
    const value = Number(rawValue);
    return Number.isNaN(value) ? max : Math.max(max, value);
  }, config.start - 1);

  return `${config.prefix}${highest + 1}`;
}

export const mockApi = {
  async list(resource) {
    const db = readDb();
    return withDelay(db[resource] ?? []);
  },

  async create(resource, payload) {
    const db = readDb();
    const items = db[resource] ?? [];
    const nextItem = { id: nextId(resource, items), ...payload };
    db[resource] = [nextItem, ...items];
    writeDb(db);
    return withDelay(nextItem);
  },

  async update(resource, id, payload) {
    const db = readDb();
    const items = db[resource] ?? [];
    let updatedItem = null;
    db[resource] = items.map((item) => {
      if (item.id !== id) {
        return item;
      }

      updatedItem = { ...item, ...payload };
      return updatedItem;
    });
    writeDb(db);
    return withDelay(updatedItem);
  },

  async remove(resource, id) {
    const db = readDb();
    const items = db[resource] ?? [];
    db[resource] = items.filter((item) => item.id !== id);
    writeDb(db);
    return withDelay({ success: true, id });
  },

  async reset() {
    writeDb(clone(mockSeeds));
    return withDelay(mockSeeds);
  },
};

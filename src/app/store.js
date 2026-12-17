import { configureStore } from "@reduxjs/toolkit";
import {
  createTransform,
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import storage from "redux-persist/lib/storage/index.js";
import paymentReducer from "../features/payment/paymentSlice.js";

export function sanitizePersistedTransactions(transactions) {
  if (!Array.isArray(transactions)) return [];

  return transactions.map((tx) => ({
    id: tx.id,
    amount: tx.amount,
    currency: tx.currency,
    status: tx.status === "processing" ? "failed" : tx.status,
    attemptCount: tx.attemptCount ?? 1,
    errorMessage:
      tx.status === "processing"
        ? "Payment was interrupted before confirmation."
        : (tx.errorMessage ?? null),
    timestamp: tx.timestamp,
  }));
}

const transactionsTransform = createTransform(
  (inboundState) => sanitizePersistedTransactions(inboundState),
  (outboundState) => sanitizePersistedTransactions(outboundState),
  { whitelist: ["transactions"] }
);

const resolvedStorage = storage?.default ?? storage;

const paymentPersistConfig = {
  key: "payment",
  storage: resolvedStorage,
  whitelist: ["transactions"],
  transforms: [transactionsTransform],
};

const persistedPaymentReducer = persistReducer(
  paymentPersistConfig,
  paymentReducer
);

export const store = configureStore({
  reducer: {
    payment: persistedPaymentReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

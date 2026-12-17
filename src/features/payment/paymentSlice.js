import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    status: "idle",
    transactions: [],
    currentTransactionId: null,
    attemptCount: 0,
    selectedTransactionId: null,
    errorMessage: null,
}

const paymentSlice = createSlice({
    name: "payment",
    initialState,
    
    reducers: {
        startPayment: (state, action) => {
            state.status = "processing";
            state.currentTransactionId = action.payload.transactionId;
            state.attemptCount += 1;
            state.errorMessage = null;
        },

        setPaymentStatus: (state, action) => {
            state.status = action.payload;
        },

        // for history entry
        addTransaction: (state, action) => {
            const exists = state.transactions.some(
                (transaction) => transaction.id === action.payload.id
            );

            if (!exists) {
                state.transactions.unshift(action.payload);
            }
        },

        // updates instead of creating duplicates :) 
        updateTransaction: (state, action) => {
            const index = state.transactions.findIndex(
                (transaction) => 
                    transaction.id === action.payload.id
            );

            if(index !== -1){
                state.transactions[index] = {
                    ...state.transactions[index],
                    ...action.payload,
                };
            }
        },

        setSelectedTransaction: (state, action) => {
            state.selectedTransactionId = action.payload;
        },

        setErrorMessage: (state, action) => {
            state.errorMessage = action.payload;
        },

        resetPayment: (state) => {
            state.status = "idle",
            state.currentTransactionId = null,
            state.attemptCount = 0;
            state.errorMessage = null;
        }
    }
})

export const {
    startPayment,
    setPaymentStatus,
    addTransaction,
    updateTransaction,
    resetPayment,
    setSelectedTransaction,
    setErrorMessage,
} = paymentSlice.actions;

export default paymentSlice.reducer;
import { configureStore } from "@reduxjs/toolkit";
import trainModelReducer from "./trainModelSlice";

const store = configureStore({
    reducer: {
        trainModelReducer: trainModelReducer
    }
})

export default store;
export type RootState = ReturnType<typeof store.getState>;
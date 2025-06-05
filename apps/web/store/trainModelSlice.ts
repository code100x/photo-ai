import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type initialStateType = {
    modelIdStore: null|string ,
    modelTrainingStore: boolean
}

const initialState: initialStateType = {
    modelIdStore: null,
    modelTrainingStore: false
}

const trainModelSlice = createSlice({
    name: 'trainModelSlice',
    initialState: initialState,
    reducers: {
        setModelIdStore: ( state, action: PayloadAction<null|string> ) => {
            state.modelIdStore = action.payload
        },
        setModelTrainingStore: (state, action: PayloadAction<boolean>) => {
            state.modelTrainingStore = action.payload
        }
    }
})

export default trainModelSlice.reducer;
export const { setModelIdStore, setModelTrainingStore } = trainModelSlice.actions;
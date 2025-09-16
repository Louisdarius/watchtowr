import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction, Slice } from "@reduxjs/toolkit";

export interface ActionsState {
  isLoading: boolean;
}

const initialState: ActionsState = {
  isLoading: false,
};

export const loadingSlice: Slice<ActionsState> = createSlice({
  name: "loading",
  initialState,
  reducers: {
    showIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { showIsLoading } = loadingSlice.actions;

export default loadingSlice.reducer;

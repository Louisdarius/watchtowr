import { combineReducers } from "@reduxjs/toolkit";
import authSlice from "./authSlice";
import loadingSlice from "./loadingSlice";
export const rootReducers = combineReducers({
  authSlice,
  loadingSlice,
});

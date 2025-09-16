import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction, Slice } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { STATIC_CONTENT } from "../../constants/defaultValues";
import { User } from "@/types/types";

export interface ActionsState {
  isAuthenticated: boolean;
  accessToken: string;
  refreshToken: string;
  user: User;
}

const initialState: ActionsState = {
  isAuthenticated: !!Cookies.get(STATIC_CONTENT.WATCHTORW_ACCESS_TOKEN),
  accessToken: Cookies.get(STATIC_CONTENT.WATCHTORW_ACCESS_TOKEN) as string,
  refreshToken: Cookies.get(STATIC_CONTENT.WATCHTORW_REFRESH_TOKEN) as string,
  user: {} as User,
};

export const authSlice: Slice<ActionsState> = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state) => {
      state.isAuthenticated = true;
      window.location.reload();
    },
    logout: (state) => {
      state.isAuthenticated = false;
      Cookies.remove(STATIC_CONTENT.WATCHTORW_ACCESS_TOKEN);
      Cookies.remove(STATIC_CONTENT.WATCHTORW_REFRESH_TOKEN);
      window.location.reload();
    },
    userInfo: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  },
});

export const { login, logout, userInfo } = authSlice.actions;

export default authSlice.reducer;

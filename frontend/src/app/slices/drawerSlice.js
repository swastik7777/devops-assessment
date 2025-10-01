import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isOpen: false,
  isHeaderOpen: false,
};

export const drawerSlice = createSlice({
  name: "drawer",
  initialState,
  reducers: {
    openDrawer: (state) => {
      state.isOpen = true;
    },
    openHeaderDrawer: (state) => {
      state.isHeaderOpen = true;
    },
    closeHeaderDrawer: (state) => {
      state.isHeaderOpen = false;
    },
    closeDrawer: (state) => {
      state.isOpen = false;
    },
    toggleDrawer: (state) => {
      state.isOpen = !state.isOpen;
    },
  },
});

export const {
  openDrawer,
  closeDrawer,
  toggleDrawer,
  openHeaderDrawer,
  closeHeaderDrawer,
} = drawerSlice.actions;

export const selectDrawerIsOpen = (state) => state.drawer.isOpen;
export const selectHeaderDrawerIsOpen = (state) => state.drawer.isHeaderOpen;

export default drawerSlice.reducer;

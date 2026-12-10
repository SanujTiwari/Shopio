import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchCart = createAsyncThunk("cart/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/cart");
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const addToCart = createAsyncThunk("cart/add", async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/cart", { productId, quantity });
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updateCartItem = createAsyncThunk("cart/update", async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const removeCartItem = createAsyncThunk("cart/remove", async (itemId, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/cart/${itemId}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const clearCart = createAsyncThunk("cart/clear", async (_, { rejectWithValue }) => {
  try {
    await api.delete("/cart/clear");
    return { items: [] };
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    resetCart: (state) => { state.items = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; })
      .addCase(fetchCart.fulfilled, (state, action) => { state.loading = false; state.items = action.payload.items || []; })
      .addCase(fetchCart.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(addToCart.fulfilled, (state, action) => { state.items = action.payload.items || []; })
      .addCase(updateCartItem.fulfilled, (state, action) => { state.items = action.payload.items || []; })
      .addCase(removeCartItem.fulfilled, (state, action) => { state.items = action.payload.items || []; })
      .addCase(clearCart.fulfilled, (state) => { state.items = []; });
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;

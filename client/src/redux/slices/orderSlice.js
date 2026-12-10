import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const createOrder = createAsyncThunk("orders/create", async (orderData, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/orders", orderData);
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchUserOrders = createAsyncThunk("orders/fetchMine", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/orders/my-orders");
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchAllOrders = createAsyncThunk("orders/fetchAll", async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/orders/all", { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchOrderById = createAsyncThunk("orders/fetchOne", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const cancelOrder = createAsyncThunk("orders/cancel", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/orders/${id}/cancel`);
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updateOrderStatus = createAsyncThunk("orders/updateStatus", async ({ id, updates }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/orders/${id}`, updates);
    return data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const orderSlice = createSlice({
  name: "orders",
  initialState: {
    items: [],
    allOrders: [],
    current: null,
    page: 1,
    pages: 1,
    total: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => { state.loading = true; })
      .addCase(createOrder.fulfilled, (state, action) => { state.loading = false; state.items.unshift(action.payload); })
      .addCase(createOrder.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchUserOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchUserOrders.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchUserOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchAllOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.allOrders = action.payload.orders;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.total = action.payload.total;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchOrderById.fulfilled, (state, action) => { state.current = action.payload; })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const idx = state.items.findIndex((o) => o._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.allOrders.findIndex((o) => o._id === action.payload._id);
        if (idx !== -1) state.allOrders[idx] = action.payload;
      });
  },
});

export default orderSlice.reducer;

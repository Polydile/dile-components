import { configureStore } from '@reduxjs/toolkit';
import { feedbackSlice, userSlice } from '@dile/lib/redux.js';

export const store = configureStore({
  reducer: {
    feedback: feedbackSlice.reducer,
    user: userSlice.reducer,
  }
});

import { DileFeedback } from "@dile/lib/feedback.js";
import { store } from "../redux/store.js";
export const FeedbackMixin = DileFeedback(store);
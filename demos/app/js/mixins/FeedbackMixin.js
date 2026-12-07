import { DileFeedback } from "@dile/lib";
import { store } from "../redux/store.js";
export const FeedbackMixin = DileFeedback(store);
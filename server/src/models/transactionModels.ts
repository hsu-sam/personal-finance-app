import mongoose, { Schema } from "mongoose";

const transactionSchema = new mongoose.Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Transaction must belong to a user"],
  },
  name: {
    type: String,
    trim: true,
    minLength: 3,
    maxLength: 20,
    required: [true, "Recipient or sender name is required"],
  },
  avatar: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    enum: {
      values: "",
      message: "{VALUE} is not a valid category",
    },
    default: "General",
  },
  date: {
    type: Date,
    default: Date.now,
  },
  amount: {
    type: Number,
    required: [true, "Amount is required"],
    validate: {
      validator: (value: number) => value !== 0,
      message: "Amount cannot be zero",
    },
  },
});

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;

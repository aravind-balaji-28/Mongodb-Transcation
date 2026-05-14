const express = require("express");
const mongoose = require("mongoose");

mongoose
  .connect("mongodb://localhost:27017/transaction-concept?retryWrites=false")
  .then(() => {
    console.log("database connected ===>");
  })
  .catch((err) => {
    console.log(err, "database connect Err");
  });

const userSchema = new mongoose.Schema({
  name: String,
  balance: {
    type: Number,
    default: 0,
  },
});

const User = mongoose.model("User", userSchema);

const transactionSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  amount: Number,
  status: {
    type: String,
    default: "success",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Transaction = mongoose.model("Transaction", transactionSchema);

const senderId = "6a05f1b2be5377cb5ad28a9d";
const receiverId = "6a05f1abe3a8ce62a959a1f5";

async function transferMoney() {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const amt = 50;

    await User.updateOne(
      { _id: senderId },
      { $inc: { balance: -amt } },
      { session },
    );

    await User.updateOne(
      { _id: receiverId },
      { $inc: { balance: amt } },
      { session },
    );

    await Transaction.create(
      [
        {
          senderId,
          receiverId,
          amount: amt,
        },
      ],
      { session },
    );

    await session.commitTransaction();

    console.log("Transaction Success");
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    console.log("Transaction Failed", error);
  } finally {
    session.endSession();
  }
}

transferMoney();

// async function insertUser(){
//     let createUser = await User.create({name:"david"})
//     console.log("createUser: ", createUser);
// }
// insertUser()

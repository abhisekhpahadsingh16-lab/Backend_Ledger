const mongoose = require("mongoose")

const  transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true,"Transaction must be associated with sender account"],
        index:true
    },

    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Transaction must be associated with sender account"],
        index:true
    },
    status:{
        type: String,
        enum:{
            values:["PENDING", "COMPLETED","FAILED","REVERSED"],
            message: "status must be eihter PENDING, COMPLETED,FAILED,REVERSED",
        },
       default: "PENDING"
    },
    amount: {
        type: Number,
        required: [true,"Amount is required for transaction"],
        min:[0,"Amount must be greater than 0"],
    },
    idempotencyKey:{
        type: String,
        required: [true,"idempotencyKey is required for transaction"],
    }
},
    {
        timestamps:true
    })

const transactionModel  = mongoose.model("transaction",transactionSchema)

module.exports = transactionModel
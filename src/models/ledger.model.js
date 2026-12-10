const mongoose = require("mongoose")


const ledgerSchema = new mongoose.Schema({
    account:{
        type: mongoose.Schema.Types.ObjectId,
        required:[true,"Ledger must be associated with an account "],
        ref:"account",
        index:true,
        immutable:true  // it cannot be modified or deleted if it is created once 
    },
    amount:{
        type:Number,
        required:[true,"Amount is required to create a Ledger entry"],
        immutable:true
    },
    transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        required:[true,"Ledger must be associated with a transaction"],
        index:true,
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:["CREDIT","DEBIT"],
            message:"Type can be either CREDIT or DEBIT"
        },
        required:[true,"Ledger type is required"],
        immutable:true
    }
})

function preventLedgerModificaion (){
    throw new Error("Ledger entries are immutable and cannot be modified or deleted")
}

ledgerSchema.pre("findOneAndDelete",preventLedgerModificaion)
ledgerSchema.pre("findOneAndUpdate",preventLedgerModificaion)
ledgerSchema.pre("updateOne",preventLedgerModificaion)
ledgerSchema.pre("deleteOne",preventLedgerModificaion)
ledgerSchema.pre("remove",preventLedgerModificaion)
ledgerSchema.pre("deleteMany",preventLedgerModificaion)
ledgerSchema.pre("updateMany",preventLedgerModificaion)
ledgerSchema.pre("findOneAndReplace",preventLedgerModificaion)



const LedgerModel = mongoose.model("ledgerModel",ledgerSchema)

module.exports = LedgerModel

const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
// const emailService = require("../services/email.service")
const mongoose = require ("mongoose")
const userModel = require("../models/user.model")
/**
 * - Create a new transaction
 * - THE 10-STEP TRANSFER FLOW:
 *   1. Validate request
 *   2. Validate idempotency key
 *   3. Check account status
 *   4. Derive sender balance from ledger => [Retrieve the sender's current account balance]
 *   5. Create transaction (PENDING)
 *   6. Create DEBIT ledger entry
 *   7. Create CREDIT ledger entry
 *   8. Mark transaction COMPLETED
 *   9. Commit MongoDB session
 *   10. Send email notification
 */


async function  createTranction(req,res){

    // 1. Validate request
    const {fromAccount , toAccount , amount , idempotencyKey}= req.body
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
       return res.status(400).json({
            message:"fromAccount , toAccount , amount , idempotencyKey are required "
        })
    }
    const fromUserAccount = await accountModel.findOne({
        _id:fromAccount
    })
    const toUserAccount = await accountModel.findOne({
        _id:toAccount
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message:" Invalid fromAccount or toAccount"
        })
    }

    //2. Validate idempotency key
    const isTransactionAlreadyExist = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExist){ // isTransactionAlreadyExist => truth(idempotency is there )/ false (idempotency is not there )
        if(isTransactionAlreadyExist.status === "COMPLETED"){
          return res.status(200).json({
                message:"Transaction already processed ",
                transaction: isTransactionAlreadyExist
            })
        }

        if(isTransactionAlreadyExist.status === "PENDING"){
           return res.status(200).json({
                message:"Transaction is still processing"
            })
        }

         if(isTransactionAlreadyExist.status === "FAILED"){
           return res.status(500).json({
                message:"Transaction failed , Please retry"
            })
        }
         if(isTransactionAlreadyExist.status === "REVERSED"){
           return res.status(500).json({
                message:"Transaction reversed , Please retry"
            })
        }
    }
    
    // 3. Check account status

    if(fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status(400).json({
            message:"Both te account must be active for the transaction"
        })
    }

    //  4. Derive sender balance from ledger => [Retrieve the sender's current account balance]

    const balance = await fromUserAccount.getBalance()
    if(balance<amount){
        return res.status(400).json({
            message:`Insufficient balance , current balance is ${balance} , Requested amount is ${amount}`
        })
    }

    try{

    
    // 5. Create transaction (PENDING)
    //  =>session helps to complete all the task at once , if any error occures then it will abort the whole transaction 

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = (await transactionModel.create([{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    }],{session}))[ 0 ]

    // 6. Create DEBIT ledger entry

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }],{session})

    await (()=>{
        return new Promise((resolve)=>setTimeout(resolve,100*1000))
    })()

    // 7. Create CREDIT ledger entry

    const creditLedgerEntry = await ledgerModel.create([{
        account:toAccount,
        amount:amount,
        transaction: transaction._id,
        type:"CREDIT"
    }],{session})

    // 8. Mark transaction COMPLETED
    
    await transactionModel.findOneAndUpdate(
        {_id: transaction._id},
        {status:"COMPLETED"},
        {session}
    )
    
    // 9. Commit MongoDB session

    await session.commitTransaction()
    session.endSession()

  }
  catch(error){
    return res.status(400).json({
        message:"Transaction is pending ... Please retry after sometime"
    })
  }
    // 10. Send email notification
    
    // await emailService.sendTransactionSuccessEmail(req.user.email, req.user.name, toAccount)
    //     return res.status(201).json({
    //         message:"Transaction completed successfully",
    //         transaction: transaction
    //     })
   
} 

async function createInitialtransaction(req,res){
 const  {toAccount , amount , idempotencyKey}= req.body

 if(!toAccount || !amount ||!idempotencyKey){
    return res.status(400).json({
        message:"toAccount , amount , idempotencyKey is required "
    })
 }

 const toUserAccount = await accountModel.findOne({
    _id: toAccount
 }) 

 if(!toUserAccount){
    return res.status(400).json({
        message:"Invalid ToAccount "
    })
 }
 const fromUserAccount = await accountModel.findOne({
    // 
    user: req.user._id
 })

 if(!fromUserAccount){
    return res.status(400).json({
        message:"System User account Not found"
    })
 }

 const session = await  mongoose.startSession()
 session.startTransaction()

 const transaction = new transactionModel({
    fromAccount:fromUserAccount._id,
    toAccount,
    amount,
    idempotencyKey,
    status:"PENDING"
    })

 const debitLedgerEntry = await ledgerModel.create([{
    account:fromUserAccount._id,
    amount:amount,
    transaction: transaction._id,
    type:"DEBIT"
 }],{session})

  const creditLedgerEntry = await ledgerModel.create([{
    account:toUserAccount._id,
    amount:amount,
    transaction: transaction._id,
    type:"CREDIT"
 }],{session})

 transaction.status="COMPLETED"
 await transaction.save({session})

 await session.commitTransaction()
 session.endSession()

 return res.status(200).json({
    message:"Initial funds transaction completed successfully",
    transaction : transaction
 })
}

module.exports={
    createTranction, createInitialtransaction
}


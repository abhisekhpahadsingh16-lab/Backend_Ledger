const express = require("express")
const authMiddleware = require("../middleware/auth.middleware")
const transactionController = require("../controller/transaction.controller")

const router = express();

// POST /api/transactions
// Create a new Transaction

router.post("/",authMiddleware.authMiddleware, transactionController.createTranction)

// POST /api/transactions/system/initial-funds
// create initial fund transaction from system users 

router.post("/system/initial-funds",authMiddleware.authSystemUserMiddleware ,transactionController.createInitialtransaction)

module.exports = router
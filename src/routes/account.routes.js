const express = require("express")
const authMiddleware = require("../middleware/auth.middleware")
const AccountController = require("../controller/account.controller") 

const router = express()

// POST/api/account
//create a new account
router.post("/",authMiddleware.authMiddleware , AccountController.createAccountController)



// GET/api/account
//get all account of the logged in users 
//Proteted route 
router.get("/",authMiddleware.authMiddleware , AccountController.getUserAccountController)

// GET/api/account/balance/accountId
//To get the balance of the Account
router.get("/balance/:accountId",authMiddleware.authMiddleware,AccountController.getBalanceController)

module.exports = router
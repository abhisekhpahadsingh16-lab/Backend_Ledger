const express = require ("express")
const authcontroller = require("../controller/auth.controller")

const router = express()

// POST  /api/auth/REGISTER 
router.post("/register", authcontroller.userRegisterController)


//POST /api/auth/Login
router.post("/login" , authcontroller.userLoginController)

//POST /api/auth/logout

router.post("/logout",authcontroller.userLogoutController)


module.exports = router
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const tokenBlackListModel= require("../models/blackList.model")
// const emailService = require("../services/email.service")

/** 
 * - USER register controller 
 * - POST api/auth/register 
*/
    async function userRegisterController(req,res){

    const {email , password , name} = req.body 

    const isExist = await userModel.findOne({
        email:email
    }) 

    if(isExist){
        return res.status(402).json({
            message:"User already exist with the email",
            status: "failed"
        })
    }
   const user = await userModel.create({
        email,
        password,
        name
    })

    const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET , {expiresIn:"3d"} )

    res.cookie("token", token)

    res.status(201).json({
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    })

}

/** 
 * - USER login controller 
 * - POST api/auth/login 
*/

 async function userLoginController(req,res){
    const {email, password }= req.body

    const user = await userModel.findOne({email}).select("+password")

    if(!user){
        return res.status(401).json({
            message: "Email or Password is INVALID"
        })
    }

    const isValidpassword = await user.comparePassword(password)

    if(!isValidpassword){
        return res.status(401).json({
            message:"Email or password is INVALID"
        })
    }
    const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET , {expiresIn:"3d"} )

    res.cookie("token", token)

    res.status(202).json({
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    })

    // await emailService.sendRegistrationEmail(user.email , user.name)  --> to access the email serives uncomment the line 

 }


 /** 
 * - USER logout controller 
 * - POST api/auth/logout 
*/

async function userLogoutController(req,res){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    
    if(!token){
        return res.status(200).json({
            message:"User LoggedOut successfully "
        })
    }

    res.cookie("token","")

    await tokenBlackListModel.create({
        token:token
    })
    res.status(200).json({
        message:"User logged out Successfully"
    })

}


module.exports={
    userRegisterController,
    userLoginController , userLogoutController
}

















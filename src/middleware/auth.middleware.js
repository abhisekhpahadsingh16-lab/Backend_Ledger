const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")
const tokenBlackListModel= require("../models/blackList.model")

async function authMiddleware(req , res, next ){
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1] //This is commonly used in JWT authentication middleware

    if(!token){
        return res.status(401).json({
            message: "Unauthrozied access, token is not found"
        })
    }

    const isBlackListed = await tokenBlackListModel.findOne({
        token:token
    })

    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthrozied access, token is inValid"
        })
    }

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        const user = await userModel.findById(decoded.userId)
        req.user = user 
        next()
    }
    catch(err){
        return res.status(409).json({
            message: "Unauthrozied access, token is Invalid"
        })
    }
}

async function authSystemUserMiddleware(req,res,next){
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"Unauthrozied access, token is not found"
        })
    }
    const isBlackListed = await tokenBlackListModel.findOne({
        token:token
    })

    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthrozied access, token is inValid"
        })
    }

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        const user = await userModel.findById(decoded.userId).select("+systemUser")
        if(!user.systemUser){
            return res.status(403).json({
                message:"Forbidden access , not a system User "
            })
        }
        req.user = user
        return next()
    }

    catch(err){
        return res.status(409).json({
            message: "Unauthrozied access, token is Invalid"
        })
    }

}




module.exports={
    authMiddleware , authSystemUserMiddleware
}
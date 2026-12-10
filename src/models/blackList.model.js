const mongoose = require("mongoose") 

const tokenBlackListSchema = new mongoose.Schema({
    token:{
        type:String,
        required:[true,"Token is required to BlackList"],
        unique:[true,"Token is already BalckListed"]
    }
    
},{
    timestamps:true
})

tokenBlackListSchema.index({createdAt:1},{
    expireAfterSeconds:60*60*24*3 // 3days
})


const tokenBlackListModel = mongoose.model("tokenBlackListModel",tokenBlackListSchema)

module.exports= tokenBlackListModel
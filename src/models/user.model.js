const mongoose = require("mongoose")
const bcrypt = require("bcrypt")

const userSchema = new mongoose.Schema({
    email:{
        type : String,
        required: [true, "Email is required for creating account"],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/,"Enter the valid email address"],
        unique: [true, "email already exsits"]
    },

    name:{
        type:String,
        required: [true, "name is requird for creating a account"],
    },
    password:{
        type:String,
        required: [true, "password is requied for creating an account"],
        minlength:[6,"Password must have moore than 6 charecters"],
        select: false
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable: true,
        select:false

    }
},{
    timestamps: true
})

userSchema.pre("save", async function(){
    if(!this.isModified("password")){
        return 
    }

    const hash = await bcrypt.hash(this.password,10)
    this.password = hash

    return 
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password,this.password)
}

const userModel = mongoose.model("user",userSchema)

module.exports = userModel






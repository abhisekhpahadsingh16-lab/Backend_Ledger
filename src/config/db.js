const mongoose = require("mongoose")



function ConnectDB(){
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("server is connected to DB")
    })
    .catch(err=>{
        // console.log("Error connecting to DB")
        console.log("Error connecting to DB:", err.message);
        process.exit(1) // this means to stop the server if it is not connected to the database 
    })
}


module.exports = ConnectDB
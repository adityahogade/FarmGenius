const mongoose = require('mongoose');
const colors=require("colors");


const connectDB = async () => {
    try{
        MONGO_URI= "mongodb://localhost:27017/config";
        await mongoose.connect(process.env.MONGO_URI);
        console.log(
            `Connected to Database ${mongoose.connection.host}`.bgCyan.white
        );
    } catch(error){
        console.log(`error on connection ${error}.`.bgRed.white);
    }
    
};
module.exports = connectDB;

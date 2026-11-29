import mongoose from "mongoose";

// Reuse one connection across Vercel function invocations and local requests.
let connectionPromise;
export async function connectDB(uri){
 if(!uri){console.log("MongoDB URI not set — starting in demo mode.");return false;}
 if(mongoose.connection.readyState===1)return true;
 if(!connectionPromise){
  connectionPromise=mongoose.connect(uri,{serverSelectionTimeoutMS:10000,maxPoolSize:10,minPoolSize:0})
   .then(()=>{console.log("MongoDB connected.");return true;})
   .catch(error=>{connectionPromise=undefined;throw error;});
 }
 await connectionPromise;
 return true;
}

import app from "../server/src/app.js";
import {connectDB} from "../server/src/config/db.js";

export default async function handler(req,res){
 try{
  if(process.env.NODE_ENV==="production"&&(!process.env.MONGODB_URI||!process.env.JWT_SECRET)){
   return res.status(503).json({message:"Production configuration incomplete. Set MONGODB_URI and JWT_SECRET in Vercel environment variables."});
  }
  await connectDB(process.env.MONGODB_URI);
  return app(req,res);
 }catch(error){
  console.error("TERMINUS serverless startup failed:",error.message);
  return res.status(503).json({message:"TERMINUS API is temporarily unavailable. Check database configuration."});
 }
}

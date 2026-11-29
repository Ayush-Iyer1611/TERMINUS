import dotenv from "dotenv";
import {fileURLToPath} from "node:url";
dotenv.config({path:fileURLToPath(new URL("../../.env",import.meta.url))});
import app from "./app.js";
import {connectDB} from "./config/db.js";

const port=Number(process.env.PORT)||5000;
connectDB(process.env.MONGODB_URI)
 .then(()=>app.listen(port,()=>console.log("TERMINUS API listening on http://localhost:"+port)))
 .catch(error=>{console.error("MongoDB connection failed:",error.message);process.exit(1);});

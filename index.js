import express from 'express'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from "./routes/authRoutes.js"
import cors from "cors"

const app=express()
dotenv.config()
app.use(cors())
app.use(express.json())
app.use("/api/auth",authRoutes);


const port=process.env.PORT || 5000


app.listen(port,()=>{
    connectDB()
    console.log(`server is listning at ${port}`)
})
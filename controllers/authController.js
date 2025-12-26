import bcrypt from "bcrypt"
import user from "../models/user.js"
import RefreshToken from "../models/token.js"
import {genearteRefreshToken,generateAccessToken,verifyReffreshToken} from "../utils/jwtUtils.js"


// registration
export const register =async(req,res)=>{
    try {
        const {name,email,password}=req.body;
        if(!name||!email||!password){
            return res.status(400).json({error:"All Fields are required"});
        }
        const existingUser=await user.findOne({email});
        if(existingUser){
            return res.status(400).json({error:"Email Address is already registered"})
        }
        const hashedPassword=await bcrypt.hash(password,10);
        const User=await user.create({name,
            email,
            password:hashedPassword
        })
        res.status(201).json({
            message:"User registered succssfully"
            
        })
    } catch (error) {
        res.status(500).json({error:error.message})
    }
};
// login

export const login =async(req,res)=>{
    try {
        const {email,password}=req.body;
        if(!email||!password){
            return res.status(400).json({error:"All Fields are required"});
        }
      
       const User=await user.findOne({email})
       if(!User){
        return res.status(401).json({error:"Invalid email or password"})
       }

       const isMatch=await bcrypt.compare(password,User.password)
       if(!isMatch){
        return res.status(401).json({error:"Password is not mathced"})
       }
       const accessToken=generateAccessToken(User._id)
       const refreshToken=genearteRefreshToken(User._id)
      await RefreshToken.create({
        token:refreshToken,
        user:User._id,
        expiresAt: new Date(Date.now()+7*24*60*60*1000)
      })
      res.json({
        message:"Login successfull",
        user:{id:User._id,name:User.name,email:User.email},
        accessToken,
        refreshToken
      });

    } catch (error) {
        res.status(500).json({error:error.message})
    }
};


export const refreshToken=async(req,res)=>{
    try {
        const {refreshToken}=req.body;

        if(!refreshToken){
            return res.status(401).json({error:"invalid refresh token"})
        }
        const storedToken=await RefreshToken.findOne({refreshToken});
        if(!storedToken){
            return res.status(403).json({error:"invalid revoked token"})
        }

   let payload 
   try {
    payload=verifyReffreshToken(refreshToken);
   } catch (error) {
    await RefreshToken.deleteOne({_id:storedToken._id})
   return res.status(403).json({error:"Inavalid Refresh Token"})

}
if(new Date()>storedToken.expiresAt){
    await RefreshToken.deleteOne({_id:storedToken._id});
    return res.status(403).json({error:"Refresh Token expired"})
}
 await RefreshToken.deleteOne({_id:storedToken});
 const newAccessToken=generateAccessToken(payload.userID)
 const newRefreshToken=generateRefreshToken(payload.userID)

 await RefreshToken.create({
    refreshToken:newRefreshToken,
    user:payload.userID,
    expiresAt:new Date(Date.now()+7*24*60*60*1000)
 })

 res.json({accessToken:newAccessToken,
    refreshToken:newRefreshToken
 })

    } catch (error) {
      res.status(500).json({error:error.message})  
    }
}
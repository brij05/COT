import jwt from 'jsonwebtoken'
export const generateAccessToken=(userID)=>{
    return jwt.sign({userID},process.env.JWT_ACCESS_SECRET,{
        expiresIn:"1m"
    })
}
export const genearteRefreshToken=(userID)=>{
    return jwt.sign({userID},process.env.JWT_REFRESH_TOKEN,{
        expiresIn:"7d"
    })
}
export const verifyReffreshToken=(token)=>{
    return jwt.verify(token.env.JWT_REFRESH_TOKEN)
}
 
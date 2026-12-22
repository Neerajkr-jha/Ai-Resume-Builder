import jwt from 'jsonwebtoken'

const protect=async(req,res,next)=>{
    const token=req.headers.authorization;
    if(!token){
        return res.status(401).json({message:"Unauthorized"});
    }
    try {
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        // Google sessions issued before the unified login flow used _id.
        const userId = decoded.userId ?? decoded._id;
        if (typeof userId !== "string" || !/^[a-f\d]{24}$/i.test(userId)) {
            return res.status(401).json({message:"Unauthorized"});
        }
        req.userId = userId;
        next();
    } catch (error) {
        return res.status(401).json({message:"Unauthorized"});
    }
}
export default protect;

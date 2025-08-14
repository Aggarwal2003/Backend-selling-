const {Router}=require("express");
const {User}=require("../db");
const jwt =require("jsonwebtoken");


const userRouter=Router();
const bcrypt =require("bcrypt");

userRouter.post("/signup", async function(req,res){
    const {email, password,firstName, lastName}=req.body; //todo adding zod validation
    //todo :hash thepassword so plaintext pw is not stored in the db
   try{
        const hashedPassword=await bcrypt.hash(password,10); //10 salt rounds

        await User.create({
            email:email,
            password: hashedPassword,
            firstName:firstName,
            lastName:lastName
        });
        res.json({msg:"signup successfull"});
   } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Something went wrong" });
    }
});

userRouter.post("/signin", async function(req,res){

    const {email, password}=req.body;
    try{
        const user=await User.findOne({//either the user or undefined
            email:email,
            password:password
        });
        if(!user){
            return res.status(401).json({error:"Invaid email or password"});
        }

        const isMatch=await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(401).json({error:"invalid email or password"});
        }

        const token=jwt.sign({
            id:user._id
        },JWT_USER_PASSWORD);
        res.json({ token });
    }catch(err){
        console.error(err);
        res.status(500).json({
            error:"something went wrong"
        });
    }
})



module.exports={
    userRouter:userRouter
}
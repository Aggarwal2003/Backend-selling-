const {Router}=require("express");

const adminRouter=Router();
const {Admin}=require("../db")
const jwt =require("jsonwebtoken");
const { JWT_ADMIN_PASSWORD } = require("../config");
const { Course } = require("../db");



const bcrypt =require("bcrypt");
const { adminMiddelware } = require("../middelware/admin");
const course = require("./course");

//bcrypt ,zod, jsonwebtoken


adminRouter.post("/signup", async function(req,res){
    const {email, password, firstName, lastName}=req.body; //todo adding zod validation
    //todo :hash the passsword so plaintext pw is not stored in the db

    //todo :put inside a try catch block 
    try{
        const hashedPassword=await bcrypt.hash(password,10);//10 salt rounds
        
        await Admin.create({
            email:email,
            password:hashedPassword,
            firstName:firstName,
            lastName:lastName
        });
        return res.json({msg:"signup successfull"})
    }catch(e){
        console.error(e);
        res.status(500).json({error:"something went wrong"});
    }
});

adminRouter.post("/signin", async function(req,res){
    const {email, password}=req.body;

    try{
        const admin=await Admin.findOne({//either the user or undefined
            email:email,
        });
        if(!admin){
            return res.status(401).json({
                error:"invalid email or password"
            })
        }
        const isMatch=await bcrypt.compare(password,admin.password);
        if(!isMatch){
            res.status(401).json({error:"invalid email or password"});
        }

        const token=jwt.sign({
            id:admin._id
        },JWT_ADMIN_PASSWORD);
        res.json({token});
    }catch(err){
        console.error(err);
        res.status(500).json({
            error:"something went wrong"
        });
    }
});


adminRouter.post("/course", adminMiddelware, async function(req,res){

    const adminId=req.userId;
    const {title,description,imageUrl,price}=req.body;

    try{
        const newCourse=await Course.create({
        title:title,
        description:description,
        imageUrl:imageUrl,
        price:price,
        creatorId:adminId,
        })
        res.json({
            msg:"Course created",
            courseId: newCourse._id
        });
    }catch(err){
        console.error(err);
        res.status(500).json({error:"something went wrong"});
    }
    
})



adminRouter.put("/course", adminMiddelware,async function(req,res){
    const adminId=req.userId;
    const {title,description,imageUrl,price,courseId}=req.body;

    const course=await course.updateOne({
        _id:courseId,
        creatorId:adminId
    },{
        title:title,
        description:description,
        imageUrl:imageUrl,
        price:price
    })

    res.json({
        message:"Course update",
        courseId:course._id
    })
})


adminRouter.get("/course/bulk", adminMiddelware,async function(req,res){
    const adminId=req.userId;
    

    const courses=await course.find({
        creatorId:adminId
    })

    res.json({
        message:"Course update",
        courses
    })
})

module.exports={
    adminRouter:adminRouter
}
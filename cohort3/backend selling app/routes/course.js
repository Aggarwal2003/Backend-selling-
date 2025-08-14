const {Router}=require("express");

const courseRouter=Router();

courseRouter.post("/purchases", function(req,res){
    //you  would expect tht user to pay you money
    res.json({
        msg:"signup-endpoint"
    })
})

courseRouter.get("/preview", function(req,res){
    res.json({
        msg:"signup-endpoint"
    })
})

module.exports={
    courseRouter:courseRouter
}
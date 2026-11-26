const express = require('express');
const app = express();
const ExpressError = require("./express_error");

// app.use((req, res, next) => {
//     console.log("Hi, I am 1st middleware");
//     next();
// });

// app.use((req, res, next) => {
//     console.log("Hi, I am 2nd middleware");
//     next();
// });

const checkToken =  (req, res, next) => { //this middleware will be executed only for /api route is "/api?token=giveaccess" otherwise it will not be executed
    let {token} = req.query;
    if(token === "giveaccess") {
        next();
    } 
    throw new ExpressError (401, "ACCESS DENIED!");
};



app.get("/api", checkToken, (req,res) => {
    res.send("Data")
});

app.use("/random", (req, res, next) => {
    console.log(" Hi, this is only for random");
    next();
});



// //logger - morgan
// app.use((req,res, next) => {
//     req.time = Date.now();
//     console.log(req.method, req.hostname, req.path, req.time);
//     next();
// });

app.get("/", (req,res) => {
    res.send("Hi, I am root");
});

app.get("/random", (req, res) => {
    res.send(" Hi, this is random");
});

app.get("/err", (req, res) => {
    abcd = abcd;
});

//activity
app.get("/admin", (req, res) => {
    throw new ExpressError(403, "You are not an admin");
});

app.use((err, req, res, next) => { 
    let{status = 500, message = "Some Error occured"} = err;
    res.status(status).send(message);
});


//404
// app.use((req, res) =>{
//     res.status(404).send("Page not found!"); //if nothing matches, this middleware will be executed
// });

app.listen(8080, () => {
    console.log("server listening on port 8080");
});
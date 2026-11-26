const express = require('express');
let app = express();
const mongoose = require('mongoose');
const path = require('path');
const Chat = require('./models/chats');
const methodOverride = require('method-override');
const ExpressError = require("./express_error");

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride('_method'));

main()
.then(() => {
    console.log("connection successful");
}).catch((err) => {
    console.log(err);
});

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/fakewhatsapp');
}

//index route
app.get("/chats", async (req, res, next) => {
    try{
        let chats = await Chat.find();
        // console.log(chats);
        res.render("index.ejs", {chats});
    } catch(err) {
        next(err);
    }
});

//new route
app.get("/chats/new", (req, res) => {
    res.render("new.ejs");
});

//create route
app.post("/chats", async (req, res, next) => {
    try{
        let {from, to, msg} = req.body;
        let newChat = new Chat({
            from: from,
            to: to,
            msg: msg,
            created_at: new Date()
        });

        await newChat.save();
        res.redirect("/chats");
    } catch(err) {
        next(err); 
}});

function wrapAsync(fn) {
    return function(req, res, next) {
        fn(req, res, next).catch((err) => next(err));
    }
}

//New - Show route (for error handling)
    app.get("/chats/:id", wrapAsync(async (req, res, next) => {
            let {id} = req.params;
            let chat = await Chat.findById(id);
            if(!chat) {
                next(new ExpressError(404, "Chat not found"));
            }
            res.render("edit.ejs", {chat});
    }));

//edit route
app.get("/chats/:id/edit", wrapAsync(async (req,res, next) => {
        let {id} = req.params;
        let chat = await Chat.findById(id);
        console.log(chat);
        res.render("edit.ejs", {chat});
}));

//update route
app.put("/chats/:id", wrapAsync(async (req, res) => {
        let {id} = req.params;
        let {msg: newMsg} = req.body;
        console.log(newMsg);    
        let updatedChat = await Chat.findByIdAndUpdate(id, {msg: newMsg}, {runValidators: true}, {new: true});
        console.log(updatedChat);
        res.redirect("/chats");
}));

//delete route
app.delete("/chats/:id", wrapAsync(async (req, res, next) => { 
        let {id} = req.params;
        let deletedChat = await Chat.findByIdAndDelete(id);
        console.log(deletedChat);
        res.redirect("/chats");
   
}));

app.get('/', (req, res) => {
    res.send('root is Working');
});

const handleValidationError = (err) => {
    console.log("This is a validation error, follow the rules");
    console.dir(err.message);
    return err;
}

app.use((err, req, res, next) => { 
    console.log(err.name);
    if(err.name === "ValidationError") {
       err = handleValidationError(err);
    }
    next(err);
});

//error handling middleware
app.use((err, req, res, next) => {
    let {status = 500, message = "Something went wrong"} = err;
    res.status(status).send(message);
});

app.listen(8080, () => {
    console.log('Server is running on port 8080');
});
if(process.env.NODE_ENV!=="production"){
    require('dotenv').config();
}
// console.log("Cloud Name:", process.env.CLOUD_NAME);
// console.log("API Key:", process.env.CLOUD_API_KEY);
// console.log("API Secret:", process.env.CLOUD_API_SECRET);
const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");
const server = http.createServer(app);
const allowedOrigins = [
    "http://localhost:5173",
    "https://airbnb-1-gnio.onrender.com"
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.indexOf(origin) !== -1 || origin.includes("onrender.com")) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true
};

const io = new Server(server, {
    cors: corsOptions
});

const Message = require("./models/message.js");

io.on("connection", (socket) => {
    socket.on("join_room", ({ room }) => {
        socket.join(room);
    });
    
    socket.on("send_message", async ({ room, senderId, receiverId, listingId, text }) => {
        try {
            const newMessage = new Message({
                sender: senderId,
                receiver: receiverId,
                listing: listingId,
                text: text
            });
            await newMessage.save();
            
            io.to(room).emit("receive_message", {
                _id: newMessage._id,
                sender: { _id: senderId },
                receiver: { _id: receiverId },
                listing: listingId,
                text: text,
                createdAt: newMessage.createdAt
            });
        } catch (err) {
            console.error("Socket send_message error:", err);
        }
    });
});

const mongoose = require("mongoose");
const cors = require("cors");
main().catch(err => console.log(err));
const path = require("path");
const methodOverride = require("method-override");
const ExpressError = require("./utilis/customerror.js");
const cookieParser=require("cookie-parser");

app.use(cors(corsOptions));

app.use(cookieParser());
const session=require("express-session");
const MongoStore = require('connect-mongo');
const flash=require("connect-flash");
const User=require("./models/user.js");
const jwt = require("jsonwebtoken");

// Router imports
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const bookingRouter = require("./routes/booking.js");
const userRouter = require("./routes/user.js");
const messageRouter = require("./routes/message.js");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

const store=MongoStore.create({
    mongoUrl:process.env.ATLAS_DB_URL,
    crypto: { 
        secret:process.env.SECRET,
    },
    touchAfter:24*3600,
});
store.on("error",function(e){
    console.log("session store error",e);  
})
const sessionoption={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+1000*60*60*24*7,
        maxAge:1000*60*60*24*7,
        httoOnly:true
    }
};
app.use(session(sessionoption));
app.use(flash());
app.use(async (req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    
    const token = req.cookies ? req.cookies.token : null;
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallbacksecret");
            const user = await User.findById(decoded.id);
            req.user = user;
        } catch (err) {
            res.clearCookie("token");
        }
    }
    res.locals.currUser = req.user;
    next();
});
async function main() {
  const dbUrl = process.env.ATLAS_DB_URL || 'mongodb://127.0.0.1:27017/Wanderlast';
  await mongoose.connect(dbUrl);
}

let port = 7560;

// ROOT ROUTE
app.get("/", (req, res) => {
  res.redirect("/listings");
});

// Mount Routers
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", bookingRouter);
app.use("/", userRouter);
app.use("/", messageRouter);

// 404 ROUTE
app.use((req, res) => {
    res.status(404).json({ success: false, error: "Page not found" });
});

// ERROR HANDLING
app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).json({ success: false, error: message });
});

//ab user ke liye route create karenge


server.listen(port, () => {
    console.log("Server is running on port 7560");
});

const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require("bcryptjs");
const path = require('path');  
const userModel = require("./models/user");
const jwt = require('jsonwebtoken');

const app = express();

// view engine
app.set("view engine", "ejs");

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

// routes
app.get('/', (req, res) => {
    res.render("index");
});

app.post('/create', async (req, res) => {
    try {
        const { username, email, password, age } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const createUser = await userModel.create({
            username,
            email,
            password: hashedPassword,
            age
        });

        let token = jwt.sign({ email }, "xyzwer");
        res.cookie("token", token);

        res.render("login");
    } catch (err) {
        console.log(err);
        res.send("Error");
    }
});

// to login
app.get('/login', (req, res) => {
    res.render("login");
});

app.post('/login', async (req, res) => {
    let user = await userModel.findOne({ email: req.body.email });
    if (!user) return res.send("something is wrong");

    bcrypt.compare(req.body.password, user.password, function (err, result) {
        if (result) {
            let token = jwt.sign({ email: user.email }, "xyzwer");
            res.cookie("token", token);
            res.render("success");
        } else {
            res.send("something is wrong");
        }
    });
});


app.get("/logout", (req, res) => {
    res.cookie("token", "");
    res.send("logged out");
});

// server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});

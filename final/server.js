const express = require("express");
const cookieParser = require("cookie-parser");

require('dotenv').config();

const express = require('express');
const path = require('path');

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use(express.static('public'));

app.listen(process.env.PORT, () => {
   console.log(`Server running on port ${process.env.PORT}`);
});
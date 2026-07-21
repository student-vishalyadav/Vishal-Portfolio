const express = require("express");
require("dotenv").config();
const db = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const projectRoutes = require("./routes/projects.routes");
const skillsRoutes = require("./routes/skills.routes");
const experienceRoutes = require("./routes/experience.routes");

const contactsRoutes = require("./routes/contect.routes");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();
const port = process.env.PORT || 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(cookieParser());
app.use("/user", authRoutes);
app.use("/projects", projectRoutes);
app.use("/skills", skillsRoutes);
app.use("/experience", experienceRoutes);
app.use("/contects", contactsRoutes);
app.get("/", (req, res) => {
  res.send("hi mera Dil");
});

app.listen(port, () => {
  console.log("Your server is listen on this Port : " + port);
});

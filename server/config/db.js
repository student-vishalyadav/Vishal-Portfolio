const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URL);
}

connectDB()
  .then(() => {
    console.log("Now your Db is connected");
  })
  .catch((error) => {
    console.log("Data base Error : " + error);
  });

module.exports = mongoose;

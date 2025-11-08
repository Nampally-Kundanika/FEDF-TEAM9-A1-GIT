
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  secret: { type: String, required: true }, 

  
  images: [
    {
      name: String,
      data: String, 
      tags: [String],
      trash: { type: Boolean, default: false },
    },
  ],
});

module.exports = mongoose.model("User", userSchema);
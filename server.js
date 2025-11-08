// server.js
const express = require("express");
const speakeasy = require("speakeasy");
const qrcode = require("qrcode");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

//momgodb connection
mongoose
  .connect(
    "mongodb+srv://avulapooja8_db_user:Pooja%40123@cluster0.yaqidrj.mongodb.net/studentDB?appName=Cluster0"

  )
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  secret: String, 
});

const User = mongoose.model("User", userSchema);


app.use(express.static(path.join(__dirname,)));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "register.html"));
});


app.post("/generate-mfa", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: "Email required" });

    const secret = speakeasy.generateSecret({
  name: `PixCloud (${email})`,
});
  

    const qr = await qrcode.toDataURL(secret.otpauth_url);

   
    await User.findOneAndUpdate(
      { email },
      { secret: secret.base32 },
      { upsert: true, new: true }
    );

    res.json({ qr }); 
    
  } catch (err) {
    console.error("Error generating MFA:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


app.post("/verify-mfa", async (req, res) => {
  try {
    const { email, token } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "User not found" });

    const verified = speakeasy.totp.verify({
      secret: user.secret,
      encoding: "base32",
      token,
      window: 1,
    });

    res.json({ success: verified });
  } catch (err) {
    console.error("Error verifying MFA:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


app.listen(3000, () =>
  console.log("✅ Server running on http://localhost:3000")
);
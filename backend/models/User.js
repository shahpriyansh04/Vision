const mongoose= require('mongoose')
const bcrypt= require('bcryptjs')
const jwt= require('jsonwebtoken')
const { jwtSecret, jwtLifetime }= require('../utils/config')

const UserSchema= new mongoose.Schema({
name:{
    type: String,
    required: [true, "Please Enter Your Name"],
    minLength: [2, "Name must have at least 2 characters"],
    maxLength: [20, "Name can have at most 20 characters"]
},
email: {
    type: String,
    required:[true, "Please Enter Valid Email"],
    match: [/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,  "Please Enter Valid Email"],
    unique: true
},
password:{
    type: String,
    required: [true, "Please Enter a password"],
    minLength: [6, "Password must have at least 6 characters"],
}
})

UserSchema.pre('save', async function(){
    const salt= await bcrypt.genSalt(10)
    this.password= await bcrypt.hash(this.password, salt)
})

UserSchema.methods.createJWT = function () {
    return jwt.sign(
      { userId: this._id, name: this.name },
      jwtSecret,
      { expiresIn: jwtLifetime }
    );
  };

UserSchema.methods.comparePassword=async function(enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password)
}

module.exports= mongoose.model('User', UserSchema)
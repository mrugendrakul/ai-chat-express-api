const mongoose =  require( "mongoose");
const schema = mongoose.Schema

const user = new schema( {
    username:String,
    emailId:{type:String,require:true, unique: true},
})

module.exports = mongoose.model('User',user)
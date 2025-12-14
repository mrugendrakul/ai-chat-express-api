const mongoose = require('mongoose')
const schema = mongoose.Schema

const chatSchema = new schema({
    userId:{type:schema.Types.ObjectId, ref:'User'},
    chatName:{type:String},
    model:{type:String},
},{timestamps:true}
)

chatSchema.index({userId:1,updatedAt:1})

module.exports = mongoose.model('Chat',chatSchema)
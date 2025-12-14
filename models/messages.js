const mongoose = require('mongoose')
const schema = mongoose.Schema

const messageSchema = new schema({
    chatId:{type:schema.Types.ObjectId, ref:'Chat'},
    role:String,
    content:String,
},{timestamps:true}
)

messageSchema.index({chatId:1,createdAt:1})

module.exports = mongoose.model('Message',messageSchema)
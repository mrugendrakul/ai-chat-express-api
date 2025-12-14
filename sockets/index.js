const io = require('socket.io')();

const socketapi = {
    io:io
}

const liveMessageController = require('./liveMessage')

// io.on("connection",(socket)=>{
//     console.log('A user connected',socket.id)
//     socket.emit("message","hello world")
//     socket.on('reply',(data)=>{
//         console.log("Received data",data)
//         socket.emit("message",{"data ":data})
//     })
//     socket.on('disconnect',()=>{
//         console.log("disconnected user here")
//     })
// })

io.of(/^\/live-chat\/.+$/).on('connection',liveMessageController)


module.exports = socketapi
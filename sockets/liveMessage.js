

module.exports = (socket)=>{
    const path = socket.nsp.name
    const ids = path.split('/')
    console.log('A user connected',ids[2])
    socket.emit("message","hello world")
    socket.on('reply',(data)=>{
        console.log("Received data",data)
        socket.emit("message",{"data ":data})
    })
    socket.on('disconnect',()=>{
        console.log("disconnected user here")
    })
}

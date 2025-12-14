var express = require('express');
const user = require('../models/user');
const chat = require('../models/chat');
const messages = require('../models/messages');
var router = express.Router();

/* GET users listing. */
router.get('/', async (req, res, next) => {
    const ollamaResponse = await fetch('http://127.0.0.1:11434/')
    // res.send('respond from api goes here');
    res.send({ "response": `${await ollamaResponse.text()}` })
});

router.post('/create-user', async (req, res, next) => {
    const { userName, emailId } = req.body
    console.log("userinsertiong --- ", { userName, emailId })
    try {
        const User = await new user({
            username: userName,
            emailId: emailId
        })
        const insUser = await User.save()
        console.log("inserting user", insUser)
        res.json(insUser)
    }
    catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})

router.get('/get-user', async (req, res, next) => {
    try {
        const { userId, emailId } = req.body
        // const getUser = await user.findById(userId)
        const getUserEmail = await user.findOne({ emailId: emailId })
        res.status(200).json(getUserEmail)
    }
    catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})

router.post('/new-chat', async (req, res, next) => {
    try {
        const { emailId, title } = req.body
        const getUser = await user.findOne({ emailId: emailId })
        const newChat = new chat({
            userId: getUser._id,
            chatName: title
        })
        const chatCreated = await newChat.save()
        res.status(200).json(chatCreated)
    } catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})

router.get('/get-chats', async (req, res, next) => {
    try {
        const { emailId } = req.body
        const getUser = await user.findOne({ emailId: emailId })
        const getChat = await chat.find({ userId: getUser._id })
        res.status(200).json(getChat)
    } catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})

router.post('/chating', async (req, res, next) => {
    try {
        const { chatId, role, content } = req.body

        const message = new messages({
            chatId: chatId,
            role: role,
            content: content
        })

        const createdMessage = await message.save()

        res.status(200).json(createdMessage)
    }
    catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})

router.get('/get-messages', async (req, res, next) => {
    try {
        console.log("Rreq", req.query)
        const { chatId } = req.query

        const messageList = await messages.find({ chatId: chatId })
        // setTimeout(()=>{
        res.status(200).json(messageList)
        // ,2000)}d
    }
    catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})

router.post('/send-Message', async (req, res, next) => {
    try {
        const { chatId, role, content } = req.body

        const message = new messages({
            chatId: chatId,
            role: role,
            content: content
        })
        // const getUser = user.findById(chatId)
        await chat.updateOne(
            { _id: chatId },
            { $currentDate: { updatedAt: true } }
        )
        await message.save()

        const messageList = await messages.find({ chatId: chatId }).limit(20)

        const aiMessageList = messageList.map((mess) => (
            {
                role: mess.role,
                content: mess.content
            }
        ))

        console.log("Messages are, ", aiMessageList)

        const ollamaResponse = await fetch('http://127.0.0.1:11434/api/chat', {
            method: 'post',
            body: JSON.stringify({
                messages: aiMessageList,
                "model": "qwen2.5-coder:3b",
                stream: false
            })
        })
        const response = await ollamaResponse.text()
        console.log("ollma resposne", response)
        const ollamaObject = JSON.parse(response)
        const ollamaMessage = ollamaObject.message
        console.log("ollama message", ollamaMessage)
        const ollamaMessageSaving = new messages({
            chatId: chatId,
            role: ollamaMessage.role,
            content: ollamaMessage.content
        })

        await ollamaMessageSaving.save()

        res.status(200).send(ollamaMessage)
    }
    catch (e) {
        console.error("Error occured", e)
        next(e)
    }
})
module.exports = router;

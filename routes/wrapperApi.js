var express = require('express')
const { model } = require('mongoose')

const router = express.Router()

router.get('/online',async(req,res,next)=>{
    const {model} = req.params
try{
    const ollamaResponse = await fetch('http://127.0.0.1:11434/')
    if(!ollamaResponse){
        throw (ollamaResponse)
    }
    // res.send('respond from api goes here');
    res.send({ "response": `${await ollamaResponse.text()}` })
}
    catch(e){
        console.error("Error in ollama connecting",e)
        next(e)
    }
})

router.get('/online',async(req,res,next)=>{
    const {model} = req.params

    const ollamaResponse = await fetch('http://127.0.0.1:11434/')
    // res.send('respond from api goes here');
    res.send({ "response": `${await ollamaResponse.text()}` })
})

router.get('/tags',async(req,res,next)=>{
    const ollamaTags = await fetch('http://127.0.0.1:11434/api/tags')
    const ollamaJson = await ollamaTags.json()
    res.send(ollamaJson)
    
})

router.post('/chat',async(req,res,next)=>{
    const {model, messages, stream} = req.body

    try{
        if(stream == false){
        const ollamaSimpleResponse = await fetch('http://127.0.0.1:11434/api/chat',{
            method:'post',
            body: JSON.stringify(req.body)
        }
        )
        const response = await ollamaSimpleResponse.json()
        console.log("Ollama response no streaming",response)

        res.status(200).send(response)
    }
    else{
        res.status(403).send({"error":"Streaming response not allowed on this endpoint"})
    }}
    catch(e){
        next(e)
    }
})

router.post('/streamingChat',async(req,res,next)=>{
    const {model,messages,stream} = req.body
    console.log("Getting messages are -> ",messages)
    try{
        if(stream===true){
            const ollamaStreamingResponse = await fetch('http://127.0.0.1:11434/api/chat',{
                method:'post',
                body:JSON.stringify(req.body)
            })

            res.setHeader('Content-Type','application/x-ndjson')
            res.setHeader('Transfer-Encoding','chunked')

            for await (const chunk of ollamaStreamingResponse.body){
                const textChuck = new TextDecoder().decode(chunk)
                const lines  = textChuck.split('\n')

                for(const line of lines){
                    if(!line.trim()) continue;
                    try{
                        // console.log("type of line",typeof line)
                        const json = JSON.parse(line)
                        res.write(`${JSON.stringify(json)} \n`)
                    }
                    catch(e){
                        console.error("Error parsing the ollam chuck - ",e)
                        console.log("type of line",typeof line)
                    }
                }
            }
            res.end()
        }
        else{
            res.status(403).send({message:"Endpoint only for streaming"})
        }
    }catch(e){
        next(e)
    }
})

module.exports = router
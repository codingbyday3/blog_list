const User = require('../models/user')
const usersRouter = require('express').Router()
const bcrypt = require('bcrypt')

usersRouter.get('/',async (request, response) => {
    const users = await User.find({}).populate('blogs', { url: 1, title: 1, author: 1, id: 1})
    response.status(200).json(users)
})

usersRouter.post('/', async (request, response) => {
    const { username, name, password } = request.body

    if (!password || password.length < 3){
        return response.status(400).json({error: 'Password was not correctly inputed'})
    }
    if(!username || username.length < 3){
        return response.status(400).json({error: 'Username was not correctly inputed'})
    }
    
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    const user = new User({
        username,
        name,
        passwordHash
    })

    const newUser = await user.save()
    response.status(201).json(newUser)
})

module.exports = usersRouter
const User = require('../models/user')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')

const loginRouter = require('express').Router()


loginRouter.post('/', async (request, response) => {
    const { username, password } = request.body

    const user = await User.findOne({ username })
    const isPasswordCorrect = user === null 
        ? false
        : await bcrypt.compare(password, user.passwordHash)

    if(!(user && isPasswordCorrect)){
        response.status(401).send({error: 'Username or password is not correct'})
    }

    const userForToken = {
        username: user.username,
        id: user._id
    } 

    const token = jwt.sign(userForToken, process.env.SECRET)

    response
        .status(200)
        .send({token, username: user.username, name: user.name})
})

module.exports = loginRouter
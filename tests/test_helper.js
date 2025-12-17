const { mongoose } = require('mongoose')
const Blog = require('../models/blog')
const User = require('../models/user')
const jwt = require('jsonwebtoken')


const initialBlogs = (userId) => ([
  {
    title: "React patterns",
    author: "Michael Chan",
    url: "https://reactpatterns.com/",
    likes: 7,
    user: new mongoose.Types.ObjectId(userId)
    
  },
  {
    title: "Go To Statement Considered Harmful",
    author: "Edsger W. Dijkstra",
    url: "http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html",
    likes: 5,
    user: new mongoose.Types.ObjectId(userId)
    
  },
])

const getUsers = async () => {
  const allUsers = await User.find({})
  return allUsers.map(user => user.toJSON())
}

const getBlogs = async () =>{
    const allBlogs = await Blog.find({})
    return allBlogs.map(blog => blog.toJSON())
}


const login = (user) => {

  const userForToken = {
    username: user.username,
    id: user._id.toString()
  } 

  return  jwt.sign(userForToken, process.env.SECRET)
}

module.exports = {
    initialBlogs,
    getBlogs,
    getUsers,
    login
}
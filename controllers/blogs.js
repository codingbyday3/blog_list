const blogsRouter = require('express').Router();
const Blog = require('../models/blog');
const User = require('../models/user')


blogsRouter.get('/', async (request, response) => {
  
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1, id: 1})
  response.status(200).json(blogs);

});



blogsRouter.post('/', async (request, response) => {
  const body = request.body

  const user = await User.findById(request.user.id)

  if(!user){
    return response.status(401).json({error: 'userId does not exist'})
  }
  
  const blog = new Blog({
    title: body.title,
    author: body.author,
    url: body.url,
    likes: body.likes,
    user: user._id
  });

  if(blog.title){
    const result = await blog.save()
    user.blogs = user.blogs.concat(result._id)

    await user.save()
    response.status(201).json(result);
  }else{
    response.status(400).end()
  }


});

blogsRouter.delete('/:id', async (request, response) => {


  const blog = await Blog.findById(request.params.id)

  if(!blog){
    return response.status(404).json({error: 'Blog not found'})
  }


  if(blog.user.toString() !== request.user.id){
    return response.status(403).json({error: 'You are not a creator of this blog'})
  }

  await Blog.deleteOne(blog)
  
  return response.status(204).end()



})

blogsRouter.put('/:id', async (request, response) => {

  const likes = request.body.likes

  const blogToChange = await Blog.findById(request.params.id)

  if(!blogToChange){
    response.status(404).end()
  }

  blogToChange.likes = likes

  const updatedBlog = await blogToChange.save()
  response.status(200).json(updatedBlog)
})

module.exports = blogsRouter;

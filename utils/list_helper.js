const _ = require('lodash')
const blog = require('../models/blog')

const totalLikes = (blogs) =>{
	return blogs.reduce((acc, curr) => curr.likes + acc, 0)
}

const favoriteBlog = (blogs) => {
	return blogs.reduce((max, blog) => blog.likes > max.likes ? blog : max)
}

const mostBlogs = (blogs) => {
	const numberOfBlogsByAuthor = _.countBy(blogs, 'author')
	const mostBlogsByAuthor = _.maxBy(_.keys(numberOfBlogsByAuthor), k=> numberOfBlogsByAuthor[k])

	return {author: mostBlogsByAuthor, blogs: numberOfBlogsByAuthor[mostBlogsByAuthor]}

	
}

const mostLikes = (blogs) => {
	const groupOfAuthorsBlogs = _.groupBy(blogs, 'author')
	let mostLikedAuthor = {author: '', likes: 0}
	
	for (const key of Object.keys(groupOfAuthorsBlogs)){
		const authorLikes = groupOfAuthorsBlogs[key].reduce((acc, curr) => curr.likes + acc , 0)

		mostLikedAuthor = mostLikedAuthor.likes > authorLikes ? mostLikedAuthor : {author: key, likes: authorLikes}
	}

	return mostLikedAuthor
}

module.exports = {
	totalLikes,
	favoriteBlog,
	mostBlogs,
	mostLikes
}
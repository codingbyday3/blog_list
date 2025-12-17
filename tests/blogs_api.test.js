const app = require('../app')
const mongoose = require('mongoose')
const supertest = require('supertest')
const helper = require('./test_helper')
const {test, after, beforeEach, describe} = require('node:test')
const assert = require('node:assert')
const Blog = require('../models/blog')
const User = require('../models/user')
const bcrypt = require('bcrypt')

const api = supertest(app)


describe('blog api tests', () => {

    beforeEach(async () => {
        await Blog.deleteMany({})
        await User.deleteMany({})

        const passwordHash = await bcrypt.hash('1234', 10)

        const testUser = await User.create({
            username: 'klemen',
            name:'klemen',
            passwordHash
        })

        await Blog.insertMany(helper.initialBlogs(testUser.id))

    })

    test('all blogs are in json form', async() => {
        const user = await User.findOne({ username: 'klemen'})
        await api
        .get('/api/blogs')
        .set('Authorization', `Bearer ${helper.login(user)}`)
        .expect(200)
        .expect('Content-Type', /application\/json/)
    })

    test('all blogs are saved in database',async () => {
        const user = await User.findOne({ username: 'klemen'})
        const allBlogs = await api
            .get('/api/blogs')
            .set('Authorization', `Bearer ${helper.login(user)}`)


        assert.strictEqual(allBlogs.body.length, helper.initialBlogs(user.id).length)
    })

    test('specific blog is returned in all returned blogs',async () =>{
        const user = await User.findOne({ username: 'klemen'})
        const response = await api
            .get('/api/blogs')
            .set('Authorization', `Bearer ${helper.login(user)}`)
        const allBlogs = response.body.map(blog => blog.title)

        assert.strictEqual(allBlogs[0], helper.initialBlogs(user.id)[0].title)

    })

    test('blog can be added',async () => {
        const user = await User.findOne({ username: 'klemen'})
        const newBlog = {
            title: "Canonical string reduction",
            author: "Edsger W. Dijkstra",
            url: "http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html",
            likes: 12,
        }
        await api
            .post('/api/blogs')
            .set('Authorization', `Bearer ${helper.login(user)}`)
            .send(newBlog)
            .expect(201)
            .expect('Content-Type', /application\/json/)
        
        const allBlogs = await helper.getBlogs()
        assert.strictEqual(helper.initialBlogs(user.id).length + 1, allBlogs.length)
    })

    test('blog property is id and not _id', async ()=>{
        const allBlogs = await helper.getBlogs()

        assert.ok('id' in allBlogs[0])
        assert.ok(!('_id' in allBlogs[0]))
    })

    test('likes of blog have default value of 0', async() => {
        const blogWithoutLikes = {
            title: "TDD harms architecture",
            author: "Robert C. Martin",
            url: "http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html",

        }

        const user = await User.findOne({ username: 'klemen'})

        await api
            .post('/api/blogs')
            .set('Authorization', `Bearer ${helper.login(user)}`)
            .send(blogWithoutLikes)
            .expect(201)
            .expect('Content-Type', /application\/json/)
        
        const allBlogs = await helper.getBlogs()

        assert.strictEqual(allBlogs[allBlogs.length-1].likes, 0)
    })

    test('blog is not added when title is missing', async () => {
        const blogWithoutTitle = {
            author: "Robert C. Martin",
            url: "http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html",
            likes: 2
        }
        const user = await User.findOne({ username: 'klemen'})

        await api
            .post('/api/blogs')
            .set('Authorization', `Bearer ${helper.login(user)}`)
            .send(blogWithoutTitle)
            .expect(400)
        
        const allBlogs = await helper.getBlogs()
        
        assert.strictEqual(allBlogs.length, helper.initialBlogs(user.id).length)
            
        
    })

    test('blog is succesfuly deleted',async () => {
        const allBlogsBeforeDelete = await helper.getBlogs()
        const user = await User.findOne({ username: 'klemen'})

        await api
            .delete(`/api/blogs/${allBlogsBeforeDelete[0].id}`)
            .set('Authorization', `Bearer ${helper.login(user)}`)
            .expect(204)
        
        const allBlogsAfterDelete = await helper.getBlogs()

        assert.strictEqual(allBlogsBeforeDelete.length - 1, allBlogsAfterDelete.length)
        assert(!allBlogsAfterDelete.map(blog => blog.id).includes(allBlogsBeforeDelete[0].id))

    })

    test('blog likes succesfully changed', async () => {
        const allBlogsBeforeChange = await helper.getBlogs()
        const user = await User.findOne({ username: 'klemen'})

        await api
            .put(`/api/blogs/${allBlogsBeforeChange[0].id}`)
            .set('Authorization', `Bearer ${helper.login(user)}`)
            .send({ likes: 10 })
            .expect(200)
            .expect('Content-Type', /application\/json/)
        
        const allBlogsAfterChange = await helper.getBlogs()

        assert.strictEqual(allBlogsAfterChange[0].likes, 10)

        
    })

    test.only('blog is not added if token is not provided', async () => {

        const newBlog = {
            title: "Test Blog",
            author: "Test Author",
            url: "http://test.com",
            likes: 5
        }

        const allBlogsBeforeChange = await helper.getBlogs()

        await api
            .post('/api/blogs')
            .send(newBlog)
            .expect(401)
        
        const allBlogsAfterChange = await helper.getBlogs()

        assert.strictEqual(allBlogsBeforeChange.length, allBlogsAfterChange.length)

    })
})

describe('users api tests', () =>{

    beforeEach(async () => {
        await User.deleteMany({})
        
        const passwordHash = await bcrypt.hash('secret', 10)
        const newUser = new User({
            username: 'root',
            name: 'admin',
            passwordHash
        })

        await newUser.save()
    })

    test('is there 1 user in db', async () => {
        await api
            .get('/api/users')
            .expect(200)
            .expect('Content-Type', /application\/json/)


    })

    test('did we succesfully add new user', async () => {
        const beforePost = await helper.getUsers()
        
        const user = {
            username: 'klemen',
            name: 'klemen',
            password: '12345'
        }

        await api
            .post('/api/users')
            .send(user)
            .expect(201)
            .expect('Content-Type', /application\/json/)
        
        const afterPost = await helper.getUsers()

        assert.strictEqual(beforePost.length + 1, afterPost.length)
    })

    test('if there is no username user should not be created', async () => {
        const beforCreatingNewUser = await helper.getUsers()

        const invalidUser = {
            username:'',
            name: 'klemen',
            password: '123124'
        }

        const result = await api
            .post('/api/users')
            .send(invalidUser)
            .expect(400)
            
        const afterCreatingNewUser = await helper.getUsers()

        assert.strictEqual(beforCreatingNewUser.length, afterCreatingNewUser.length)
    })

    test('if there is no password user should not be created', async () => {
        const beforCreatingNewUser = await helper.getUsers()

        const invalidUser = {
            username:'klemen',
            name: 'klemen',
            password: ''
        }

        await api
            .post('/api/users')
            .send(invalidUser)
            .expect(400)
            
        const afterCreatingNewUser = await helper.getUsers()

        assert.strictEqual(beforCreatingNewUser.length, afterCreatingNewUser.length)
    })


    test('is password with less then 3 characters invalid', async () => {
        const beforCreatingNewUser = await helper.getUsers()

        const invalidUser = {
            username:'klemen',
            name: 'klemen',
            password: '12'
        }

        await api
            .post('/api/users')
            .send(invalidUser)
            .expect(400)
            
        const afterCreatingNewUser = await helper.getUsers()

        assert.strictEqual(beforCreatingNewUser.length, afterCreatingNewUser.length)
    })
    
    test('is username with less than 3 characters invalid', async () => {
        const beforCreatingNewUser = await helper.getUsers()

        const invalidUser = {
            username:'kl',
            name: 'klemen',
            password: '1234'
        }

        await api
            .post('/api/users')
            .send(invalidUser)
            .expect(400)
            
        const afterCreatingNewUser = await helper.getUsers()

        assert.strictEqual(beforCreatingNewUser.length, afterCreatingNewUser.length)
    })

})



after(async () => {
  await mongoose.connection.close()
})

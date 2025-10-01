const express = require('express');
const app = express();
const jwt = require( 'jsonwebtoken' );
const { expressjwt: exJwt }  = require('express-jwt');

const bodyParser = require('body-parser');
const path = require('path');


app.use((req,res,next) => {
    res.setHeader('Access-Control-Allow-Origin','http://localhost:3000');
    res.setHeader('Access-Control-Allow-Headers','Content-type,Authorization');
    next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended:true }));
   
const PORT = 3000;

const secretKey = 'My super secret key';
const jwtMW = exJwt({
    secret: secretKey,
    algorithms: ['HS256']
});

let users = [
    {
        id: 1,
        username: 'Teju',
        password: '1234'
    },
    {
        id: 2,
        username: 'Telu',
        password: '4567'
    }
]; 

app.post('/api/login', (req,res) => {
    const { username, password } = req.body;
      
    const user = users.find(u => u.username === username && u.password === password);
        if(username == user.username && password == user.password) {
            let token = jwt.sign({ id : user.id , username : user.username }, secretKey,{expiresIn :'3m'});
            res.json({
                success: true,
                err: null,
                token: token
            });
        }
            
            return res.status(401).json({
                success: false,
                token: null,
                err: 'username or password is incorrect'
            });
        
    
});

app.get('/api/dashboard', jwtMW , (req,res) => {
    res.json({
        success: true,
        myContent:'Secret content that only logged in people can see!!!'
    });  
});

app.get('/api/prices', jwtMW , (req,res) => {
    res.json({
        success: true,
        myContent:'The price is $3.99'
    });
});


// Protected new settings route
app.get('/api/settings', jwtMW, (req, res) => {
    return res.json({
        success: true,
        myContent: 'This is settings page.'
    });
});


app.get('/', (req,res) => {
    res.sendFile( path.join( __dirname, 'index.html' ) );
});

app.use(function(err, req, res, next) {
    if (err.name === 'UnauthorizedError') {
        return res.status(401).json({
            success: false,
            officialError: err,
            err: 'Username or password is incorrect 2'
        });
    }
    next(err);
});

app.listen( PORT, () => {
    console.log(`Server started on PORT: ${PORT}`);
} );
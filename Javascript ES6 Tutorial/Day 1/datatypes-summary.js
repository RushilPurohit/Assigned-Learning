// Primitive Datatypes 
/* 
1) String
2) Number
3) Boolearn
4) null 
5) undefined
6) Symbol
7) BigInt
*/

const score = 100 
const scoreValue = 100.3

const isLoggedIn = false
const outsideTemp = null 
let userEmail;

// const id = Symbol('123')
// const anotherId = Symbol ('123')

// console.log(id===anotherid);

const bigNumber = 345652234n


// Non Primitive Datatypes 
/*
1) Array 
2) Objects 
3) Functions
*/
const heros = ["shaktiman","naagraj","doga"]
let myObj = {
    name: "Rushil",
    age: 22,
}

const myFunction = function() 
{
    console.log("Hello World");
}
console.log(typeof bigNumber);



// ++++++++++++++++++++++++++++++++++++++


// Stack (primitive), Heap (Non-primitive)

let myYoutubename = "rushilpurohit"

let anothername = myYoutubename
anothername = "chaiaurcode"
console.log(anothername);
console.log(myYoutubename);


let userOne = {
    email: "user@google.com",
    upi: "user@ybl"

}

let userTwo = userOne 

userTwo.email = "Rushil@google.com"

console.log(userOne.email);
console.log(userTwo.email);
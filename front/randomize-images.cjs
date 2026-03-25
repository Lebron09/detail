const fs = require('fs');
const path = '/Users/user/Documents/detailing/front/src/data/products.ts';
let content = fs.readFileSync(path, 'utf8');

const images = [
    '/assets/1.png', 
    '/assets/2.png', 
    '/assets/3.png', 
    '/assets/11.png', 
    '/assets/12.png', 
    '/assets/13.png', 
    '/assets/24.png'
];

content = content.replace(/image:\s*['"][^'"]+['"]/g, () => {
    const randomImage = images[Math.floor(Math.random() * images.length)];
    return `image: '${randomImage}'`;
});

fs.writeFileSync(path, content, 'utf8');
console.log('Images randomized');
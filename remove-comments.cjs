const fs = require('fs');
const path = require('path');

function getFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git') {
        getFiles(filePath, fileList);
      }
    } else {
      if (file.endsWith('.js') || file.endsWith('.jsx')) {
        fileList.push(filePath);
      }
    }
  }
  return fileList;
}

const files = getFiles('./src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Remove block comments /* ... */
  content = content.replace(/\/\*[\s\S]*?\*\//g, '');
  
  // Remove single line comments // ... but NOT urls like http://
  content = content.replace(/(?<!https?:)\/\/.*$/gm, '');
  
  // Squeeze multiple empty lines down to a maximum of one
  content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  fs.writeFileSync(file, content);
});
console.log('Comments removed from ' + files.length + ' files.');

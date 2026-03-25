import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('/Users/user/Documents/detailing/front/src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Replace text-text-main with text-white
    content = content.replace(/text-text-main/g, 'text-white');
    
    // Replace text-gray-900 and text-gray-800 with text-zinc-100
    content = content.replace(/text-gray-900/g, 'text-zinc-100');
    content = content.replace(/text-gray-800/g, 'text-zinc-200');
    content = content.replace(/text-gray-700/g, 'text-zinc-300');
    
    // Replace bg-background with bg-black
    content = content.replace(/bg-background/g, 'bg-black');
    content = content.replace(/bg-white/g, 'bg-zinc-950');
    content = content.replace(/bg-gray-50/g, 'bg-zinc-900');
    content = content.replace(/bg-gray-100/g, 'bg-zinc-800');
    
    // Borders
    content = content.replace(/border-gray-100/g, 'border-zinc-800');
    content = content.replace(/border-gray-200/g, 'border-zinc-700');
    
    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Updated', filePath);
    }
  }
});

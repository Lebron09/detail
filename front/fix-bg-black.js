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
    
    // Replace section backgrounds and zinc backgrounds to black for higher contrast
    content = content.replace(/bg-zinc-950/g, 'bg-[#0a0a0a]');
    content = content.replace(/bg-zinc-900/g, 'bg-[#111111]');
    content = content.replace(/bg-zinc-800/g, 'bg-[#1a1a1a]');
    
    // Ensure all text that was maybe left zinc-100 is fully white
    content = content.replace(/text-zinc-100/g, 'text-white');
    content = content.replace(/text-zinc-200/g, 'text-gray-200');
    content = content.replace(/text-zinc-300/g, 'text-gray-300');
    content = content.replace(/text-zinc-400/g, 'text-gray-400');
    content = content.replace(/text-zinc-500/g, 'text-gray-500');
    content = content.replace(/text-zinc-600/g, 'text-gray-600');
    
    // Ensure primary buttons and elements are highly visible red
    content = content.replace(/bg-primary\/10/g, 'bg-red-500/10');
    content = content.replace(/bg-primary\/20/g, 'bg-red-500/20');
    content = content.replace(/border-primary\/30/g, 'border-red-500/30');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Updated', filePath);
    }
  }
});

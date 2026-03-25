const icons = require('lucide-react');
const skip = [];
for (const k in icons) {
  if (/^[A-Z]/.test(k)) {
    const val = icons[k];
    if (typeof val === 'function' || val.$$typeof) {
      if (val.render === undefined) {
         skip.push(k);
      }
    } else {
      skip.push(k);
    }
  }
}
console.log(skip);

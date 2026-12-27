export const S = 'http://www.w3.org/2000/svg';

export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'dataset') Object.assign(e.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'html') { /* never used with untrusted data */ }
    else if (v === true) e.setAttribute(k, '');
    else e.setAttribute(k, String(v));
  }
  append(e, kids);
  return e;
}

export function sv(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(S, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, String(v));
  append(e, kids);
  return e;
}

export function append(parent, kids) {
  for (const kid of kids.flat(4)) {
    if (kid == null || kid === false) continue;
    parent.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return parent;
}

export function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }

export function button(label, cls, onClick, props = {}) {
  return el('button', { type: 'button', class: cls, ...props, onclick: onClick }, label);
}

export function focusFirst(node) {
  const t = node.querySelector('[autofocus],button,input,select,a[href],[tabindex]:not([tabindex="-1"])');
  if (t) t.focus();
}

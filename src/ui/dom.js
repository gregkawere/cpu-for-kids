// Small helpers shared by every screen.

export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  setProps(node, props);
  node.append(...children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false));
  return node;
}
export function s(tag, props = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  setProps(node, props);
  node.append(...children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false));
  return node;
}
function setProps(node, props) {
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'value') node.value = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
}
export const button = (label, onclick, props = {}) => h('button', { type: 'button', onclick, ...props }, label);

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// A 0/1 switch. Pressed state and visible text always agree.
export function bitButton(value, onclick, { label, worth } = {}) {
  return h('button', { type: 'button', class: 'bit' + (value ? ' on' : ''), onclick, 'aria-pressed': String(!!value) },
    label && h('span', { class: 'bit-label' }, label + ' '), h('b', {}, String(value)),
    worth !== undefined && h('span', { class: 'bit-worth' }, ' worth ' + worth));
}

// Redraws a region without losing the keyboard position.
export function redraw(root, ...children) {
  const list = [...root.querySelectorAll('button,input,select,[tabindex]')];
  const index = list.indexOf(document.activeElement);
  root.replaceChildren(...children.flat(Infinity).filter(Boolean));
  if (index >= 0) [...root.querySelectorAll('button,input,select,[tabindex]')][index]?.focus({ preventScroll: true });
}

export const say = text => h('p', { class: 'say', 'aria-live': 'polite' }, text);

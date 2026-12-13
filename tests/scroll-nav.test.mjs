import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/scroll-nav.js', import.meta.url), 'utf8');

function link(href) {
  const attrs = { href };
  return {
    getAttribute: name => attrs[name] ?? null,
    setAttribute: (name, value) => { attrs[name] = String(value); },
    removeAttribute: name => { delete attrs[name]; },
    get current() { return attrs['aria-current']; },
  };
}

function start(width = 1280, height = 800, motion = true) {
  const listeners = {};
  const links = ['home', 'work', 'about'].map(id => link('./#' + id));
  const tops = { home: 0, work: 1600, about: 5200 };
  const styles = { home: {}, work: {}, about: {} };
  let scroll = 0;
  let frame;
  const document = {
    documentElement: { classList: { add() {} } },
    querySelector: () => ({ querySelectorAll: () => links }),
    getElementById: id => ({
      getBoundingClientRect: () => ({ top: tops[id] - scroll }),
      style: { setProperty: (key, value) => { styles[id][key] = value; } },
    }),
  };
  const window = {
    matchMedia: () => ({ matches: motion, addEventListener() {} }),
    innerWidth: width,
    innerHeight: height,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    requestAnimationFrame: fn => { frame = fn; return 1; },
  };
  vm.runInNewContext(source, { document, window });
  return {
    active: () => links.filter(a => a.current === 'true').map(a => a.getAttribute('href')),
    styles,
    scroll(y) { scroll = y; listeners.scroll(); frame(); },
    resize(h) { window.innerHeight = h; listeners.resize(); frame(); },
  };
}

test('each ride enters the cabin, switches floors inside, and exits in reverse', () => {
  const page = start();
  for (const [from, to, start] of [['home', 'work', 0], ['work', 'about', 3600]]) {
    const departing = page.styles[from];
    const arriving = page.styles[to];
    page.scroll(start);
    assert.deepEqual(page.active(), ['./#' + from]);
    assert.equal(Number(departing['--open']), 0);
    page.scroll(start + 200);
    assert.ok(departing['--open'] > 0 && departing['--open'] < 1);
    assert.equal(Number(departing['--enter']), 0);
    page.scroll(start + 600);
    assert.equal(Number(departing['--open']), 1);
    const mid = departing['--enter'];
    assert.ok(mid > 0 && mid < 1);
    page.scroll(start + 800);
    assert.deepEqual(page.active(), ['./#' + to]);
    assert.equal(Number(arriving['--enter']), 1);
    page.scroll(start + 1000);
    assert.equal(arriving['--enter'], mid);
    assert.equal(Number(arriving['--open']), 1);
    page.scroll(start + 1600);
    assert.equal(Number(arriving['--open']), 0);
    page.scroll(start + 600);
    assert.equal(departing['--enter'], mid);
    assert.deepEqual(page.active(), ['./#' + from]);
  }
});

test('reading projects leaves the elevator at rest', () => {
  const page = start();
  page.scroll(2600);
  assert.deepEqual(page.active(), ['./#work']);
  assert.equal(Number(page.styles.work['--travel']), 0);
});

test('the handoff follows viewport height, including after resize', () => {
  const page = start(2000, 120);
  page.scroll(1100);
  assert.deepEqual(page.active(), ['./#home']);
  page.resize(800);
  assert.deepEqual(page.active(), ['./#work']);
});

test('reduced motion tracks the visible floor without starting a ride', () => {
  const page = start(1280, 800, false);
  page.scroll(800);
  assert.deepEqual(page.active(), ['./#home']);
  page.scroll(1600);
  assert.deepEqual(page.active(), ['./#work']);
  assert.equal(page.styles.work['--enter'], undefined);
});

import { cartReducer, computeTotals, deriveItems, emptyCart, parseCode } from '../../src/utils/cartLogic';
import { finalPrice, money, stockLabel } from '../../src/utils/format';

const bike = (over = {}) => ({ id: 'a1', brand: 'Honda', name: 'PCX 160', price: 3899, discount: 0, stock: 20, colors: ['White', 'Red'], ...over });

describe('format', () => {
  it('formats money like the website', () => {
    expect(money(0)).toBe('$0');
    expect(money(999)).toBe('$999');
    expect(money(8999)).toBe('$8,999');
    expect(money(1234567)).toBe('$1,234,567');
  });
  it('applies the discount to the price', () => {
    expect(finalPrice(bike({ price: 11399, discount: 10 }))).toBe(10259);
    expect(finalPrice(bike({ price: 5000, discount: 0 }))).toBe(5000);
  });
  it('describes stock', () => {
    expect(stockLabel(0)).toEqual({ text: 'Out of stock', tone: 'out' });
    expect(stockLabel(2)).toEqual({ text: 'Only 2 left', tone: 'low' });
    expect(stockLabel(10)).toEqual({ text: 'In stock', tone: 'in' });
  });
});

describe('cartReducer', () => {
  it('adds a motorcycle and merges the same bike + colour', () => {
    let s = cartReducer(emptyCart, { type: 'add', id: 'a1', color: 'White', qty: 1, max: 5 });
    s = cartReducer(s, { type: 'add', id: 'a1', color: 'White', qty: 2, max: 5 });
    expect(s.cart).toHaveLength(1);
    expect(s.cart[0].qty).toBe(3);
  });
  it('keeps different colours on separate lines', () => {
    let s = cartReducer(emptyCart, { type: 'add', id: 'a1', color: 'White', qty: 1, max: 5 });
    s = cartReducer(s, { type: 'add', id: 'a1', color: 'Red', qty: 1, max: 5 });
    expect(s.cart).toHaveLength(2);
  });
  it('never exceeds the stock', () => {
    let s = cartReducer(emptyCart, { type: 'add', id: 'a1', color: 'White', qty: 9, max: 4 });
    expect(s.cart[0].qty).toBe(4);
    s = cartReducer(s, { type: 'add', id: 'a1', color: 'White', qty: 1, max: 4 });
    expect(s.cart[0].qty).toBe(4);
  });
  it('changes quantity within 1..stock and removes lines', () => {
    let s = cartReducer(emptyCart, { type: 'add', id: 'a1', color: 'White', qty: 2, max: 5 });
    const key = s.cart[0].key;
    expect(cartReducer(s, { type: 'qty', key, qty: 0, max: 5 }).cart[0].qty).toBe(1);
    expect(cartReducer(s, { type: 'qty', key, qty: 99, max: 5 }).cart[0].qty).toBe(5);
    expect(cartReducer(s, { type: 'remove', key }).cart).toHaveLength(0);
  });
  it('clears the cart and the code', () => {
    let s = cartReducer(emptyCart, { type: 'add', id: 'a1', color: 'White', qty: 1, max: 5 });
    s = cartReducer(s, { type: 'code', code: 'RIDE10' });
    expect(cartReducer(s, { type: 'clear' })).toEqual(emptyCart);
  });
  it('hydrates from storage and ignores unknown codes / bad data', () => {
    expect(cartReducer(emptyCart, { type: 'hydrate', cart: [{ key: 'a|b', id: 'a', color: 'b', qty: 1 }], code: 'RIDE10' }).code).toBe('RIDE10');
    expect(cartReducer(emptyCart, { type: 'hydrate', cart: 'oops', code: 'HACK' })).toEqual(emptyCart);
  });
  it('prunes lines whose motorcycle was removed from the server', () => {
    let s = cartReducer(emptyCart, { type: 'add', id: 'a1', color: 'White', qty: 1, max: 5 });
    s = cartReducer(s, { type: 'add', id: 'gone', color: 'Red', qty: 1, max: 5 });
    expect(cartReducer(s, { type: 'prune', validIds: ['a1'] }).cart.map((i) => i.id)).toEqual(['a1']);
  });
});

describe('deriveItems / computeTotals', () => {
  const products = [bike(), bike({ id: 'b2', name: 'Grom', price: 3399, discount: 10, stock: 2 })];
  const cart = [{ key: 'a1|White', id: 'a1', color: 'White', qty: 2 }, { key: 'b2|Red', id: 'b2', color: 'Red', qty: 5 }, { key: 'x|Red', id: 'x', color: 'Red', qty: 1 }];

  it('joins with live product data, hides missing bikes and clamps to current stock', () => {
    const items = deriveItems(cart, products);
    expect(items.map((i) => i.id)).toEqual(['a1', 'b2']);
    expect(items[1].qty).toBe(2);
  });
  it('computes subtotal, discount and total (percentage code)', () => {
    const items = deriveItems(cart, products);
    const t = computeTotals(items, 'RIDE10');
    expect(t.subtotal).toBe(3899 * 2 + finalPrice(products[1]) * 2);
    expect(t.discount).toBe(Math.round((t.subtotal * 10) / 100));
    expect(t.total).toBe(t.subtotal - t.discount);
    expect(t.count).toBe(4);
  });
  it('flat code can never make the total negative', () => {
    const items = deriveItems([{ key: 'a1|White', id: 'a1', color: 'White', qty: 1 }], [bike({ price: 100 })]);
    const t = computeTotals(items, 'WELCOME250');
    expect(t.discount).toBe(100);
    expect(t.total).toBe(0);
  });
  it('no code means no discount', () => {
    expect(computeTotals(deriveItems(cart, products), null).discount).toBe(0);
  });
  it('validates discount codes', () => {
    expect(parseCode(' ride10 ')).toBe('RIDE10');
    expect(parseCode('WELCOME250')).toBe('WELCOME250');
    expect(parseCode('FREE')).toBeNull();
    expect(parseCode('')).toBeNull();
  });
});

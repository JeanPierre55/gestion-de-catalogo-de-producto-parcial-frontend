const products = [];
let nextId = 1;

module.exports = {
  products,
  get nextId() {
    return nextId;
  },
  set nextId(value) {
    nextId = value;
  },
};

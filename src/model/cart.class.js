import Book from './book.class.js'

const CART_KEY = 'batoibooks-cart'

export default class Cart {
  constructor() {
    this.data = []
  }

  populate() {
    try {
      const savedCart = localStorage.getItem(CART_KEY)
      this.data = savedCart ? JSON.parse(savedCart).map((book) => new Book(book)) : []
    } catch {
      this.data = []
    }
    return this.data
  }

  save() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CART_KEY, JSON.stringify(this.data))
    }
  }

  getBookById(id) {
    return this.data.find((book) => book.id === Number(id)) || {}
  }

  addItem(book) {
    if (this.getBookById(book.id).id) {
      throw new Error('El libro ya está en el carrito')
    }

    this.data.push(new Book({ ...book }))
    this.save()
  }

  removeItem(id) {
    const index = this.data.findIndex((book) => book.id === Number(id))
    if (index === -1) {
      throw new Error('El libro no está en el carrito')
    }

    this.data.splice(index, 1)
    this.save()
  }

  clear() {
    this.data = []
    this.save()
  }

  toString() {
    return this.data.map((book) => book.toString()).join('\n')
  }
}

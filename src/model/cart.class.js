import Book from './book.class.js'

export default class Cart {
  constructor() {
    this.data = []
  }

  populate() {
    return this.data
  }

  getBookById(id) {
    return this.data.find((book) => book.id === Number(id)) || {}
  }

  addItem(book) {
    if (this.getBookById(book.id).id) {
      throw new Error('El libro ya está en el carrito')
    }

    this.data.push(new Book({ ...book }))
  }

  removeItem(id) {
    const index = this.data.findIndex((book) => book.id === Number(id))
    if (index === -1) {
      throw new Error('El libro no está en el carrito')
    }

    this.data.splice(index, 1)
  }

  toString() {
    return this.data.map((book) => book.toString()).join('\n')
  }
}

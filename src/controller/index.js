import Books from '../model/books.class.js'
import Cart from '../model/cart.class.js'
import Modules from '../model/modules.class.js'
import Users from '../model/users.class.js'
import View from '../view/index.js'

export default class Controller {
  constructor() {
    this.books = new Books()
    this.modules = new Modules()
    this.users = new Users()
    this.cart = new Cart()
    this.view = new View()
  }

  async init() {
    try {
      await Promise.all([
        this.books.populate(),
        this.modules.populate(),
        this.users.populate(),
        this.cart.populate(),
      ])

      this.view.renderUsers(this.users.data)
      this.view.renderModules(this.modules.data)
      this.view.renderBooks(this.books.data, this.modules.data)
      this.view.renderCart(this.cart.data, this.modules.data)
      this.view.bindSubmitBook((bookData) => this.handleSubmitBook(bookData))
      this.view.bindModuleChange((data) => this.handleModuleChange(data))
      this.view.bindRemoveBook((bookId) => this.handleRemoveBook(bookId))
      this.view.bindBookActions({
        addToCart: (bookId) => this.handleAddToCart(bookId),
        editBook: (bookId) => this.handleEditBook(bookId),
        removeBook: (bookId) => this.handleRemoveBook(bookId),
      })
      this.view.bindCartActions({
        removeItem: (bookId) => this.handleRemoveFromCart(bookId),
        buy: () => this.handleBuyCart(),
        empty: () => this.handleEmptyCart(),
      })
      this.view.resetBookForm()
      return true
    } catch (error) {
      this.view.showMessage('error', `Error cargando los datos: ${error.message}`)
      return false
    }
  }

  async handleSubmitBook(bookData = this.view.getBookData()) {
    try {
      const book = bookData.id
        ? await this.books.changeBook(bookData)
        : await this.books.addBook({ ...bookData, userId: 2 })
      if (bookData.id) {
        this.view.updateBook(book, this.modules.data)
      } else {
        this.view.renderBook(book, this.modules.data)
      }
      this.view.showMessage(
        'info',
        bookData.id ? 'Libro modificado correctamente' : 'Libro añadido correctamente',
      )
      this.view.resetForm()
      return book
    } catch (error) {
      this.view.showMessage('error', `Error añadiendo el libro: ${error.message}`)
      return null
    }
  }

  async handleModuleChange({ moduleCode, bookId, version }) {
    try {
      const currentBook = bookId === undefined ? null : this.books.getBookById(bookId)
      const sameBook = currentBook && currentBook.moduleCode === moduleCode
      const exists = sameBook
        ? false
        : await this.books.bookExists(currentBook?.userId ?? 2, moduleCode)

      if (!this.view.isCurrentModuleCheck(version)) return

      if (exists) {
        this.view.setModuleError('Ya tienes un libro de este módulo a la venta')
      } else {
        this.view.setModuleError('')
      }
    } catch (error) {
      if (!this.view.isCurrentModuleCheck(version)) return

      this.view.setModuleError('')
      this.view.showMessage('error', `No se ha podido comprobar el módulo: ${error.message}`)
    } finally {
      this.view.finishModuleCheck(version)
    }
  }

  async handleSubmitProductForm(bookData = this.view.getBookData()) {
    return this.handleSubmitBook(bookData)
  }

  handleAddToCart(id) {
    try {
      const book = this.books.getBookById(Number(id))
      this.cart.addItem(book)
      this.view.renderCart(this.cart.data, this.modules.data)
      this.view.showMessage('info', 'Libro añadido al carrito')
      return true
    } catch (error) {
      this.view.showMessage('error', error.message)
      return false
    }
  }

  handleRemoveFromCart(id) {
    try {
      this.cart.removeItem(id)
      this.view.renderCart(this.cart.data, this.modules.data)
      this.view.showMessage('info', 'Libro eliminado del carrito')
      return true
    } catch (error) {
      this.view.showMessage('error', error.message)
      return false
    }
  }

  handleBuyCart() {
    if (this.cart.data.length === 0) {
      this.view.showMessage('error', 'El carrito está vacío')
      return false
    }

    this.view.showAlert('Compra realizada correctamente')
    this.cart.clear()
    this.view.renderCart(this.cart.data, this.modules.data)
    return true
  }

  handleEmptyCart() {
    if (!this.view.confirmEmptyCart()) return false

    this.cart.clear()
    this.view.renderCart(this.cart.data, this.modules.data)
    this.view.showMessage('info', 'Carrito vacío')
    return true
  }

  handleEditBook(id) {
    try {
      this.view.editBook(this.books.getBookById(Number(id)))
      return true
    } catch (error) {
      this.view.showMessage('error', error.message)
      return false
    }
  }

  async handleRemoveBook(id) {
    try {
      const book = this.books.getBookById(Number(id))
      const module = this.modules.getModuleByCode(book.moduleCode)
      const message = `¿Quieres eliminar el libro ${book.id} del módulo ${module.cliteral}?`
      let confirmed = true
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        try {
          confirmed = window.confirm(message)
        } catch {
          confirmed = true
        }
      }
      if (!confirmed) return false

      await this.books.removeBook(Number(id))
      this.view.removeBook(id)
      this.view.showMessage('info', 'Libro eliminado correctamente')
      return true
    } catch (error) {
      this.view.showMessage('error', `Error eliminando el libro: ${error.message}`)
      return false
    }
  }
}

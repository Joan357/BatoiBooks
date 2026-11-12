export default class View {
  constructor() {
    this.booksList = document.querySelector('#list')
    this.remove = document.querySelector('#remove')
    this.form = document.querySelector('#form')
    this.about = document.querySelector('#about')
    this.bookForm = document.querySelector('#book-form')
    this.userSelect = document.querySelector('#userId')
    this.moduleSelect = document.querySelector('#moduleCode')
    this.messages = document.querySelector('#messages')
    this.formTitle = document.querySelector('#form-title')
    this.bookIdField = document.querySelector('#book-id-field')
    this.bookIdInput = document.querySelector('#bookId')
    this.removeBookInput = document.querySelector('#remove-book-id')
    this.removeBookButton = document.querySelector('#remove-book-button')

    this.bookForm.addEventListener('reset', () => {
      this.resetBookForm()
      this.clearValidationErrors()
    })
  }

  renderUsers(users) {
    this.userSelect.innerHTML = '<option value="">-Selecciona un usuario-</option>'

    users.forEach((user) => {
      const option = document.createElement('option')
      option.value = user.id
      option.textContent = `${user.nick} (${user.id})`
      this.userSelect.append(option)
    })
  }

  renderModules(modules) {
    this.moduleSelect.innerHTML = '<option value="">-Selecciona un módulo-</option>'

    modules.forEach((module) => {
      const option = document.createElement('option')
      option.value = module.code
      option.textContent = `${module.cliteral} (${module.code})`
      this.moduleSelect.append(option)
    })
  }

  renderModuleOptions(modules) {
    this.renderModules(modules)
  }

  renderBooks(books, modules) {
    this.booksList.innerHTML = ''

    books.forEach((book) => {
      this.renderBook(book, modules)
    })
  }

  renderBook(book, moduleOrModules) {
    const module = Array.isArray(moduleOrModules)
      ? moduleOrModules.find((item) => item.code === book.moduleCode)
      : moduleOrModules
    const card = document.createElement('article')
    card.className = 'card'
    card.dataset.bookId = book.id

    const imageContainer = document.createElement('div')
    imageContainer.className = 'card-img'
    const image = document.createElement('img')
    image.src = book.photo || '/logoBatoi.png'
    image.alt = `Libro: ${book.id}`
    imageContainer.append(image)

    const body = document.createElement('div')
    body.className = 'card-body'

    const moduleTitle = document.createElement('h3')
    moduleTitle.textContent = `${module?.cliteral || book.moduleCode} (${book.id})`

    const publisher = document.createElement('h4')
    publisher.textContent = book.publisher

    const pages = document.createElement('p')
    pages.textContent = `${book.pages} páginas`

    const status = document.createElement('p')
    status.textContent = `Estado: ${book.status}`

    const sale = document.createElement('p')
    sale.textContent = book.soldDate
      ? `Vendido el ${this.formatDate(book.soldDate)}`
      : 'En venta'

    const comments = document.createElement('p')
    comments.textContent = book.comments

    const price = document.createElement('h4')
    price.textContent = `${Number(book.price).toFixed(2)} €`

    body.append(moduleTitle, publisher, pages, status, sale, comments, price)

    const actions = document.createElement('div')
    actions.className = 'card-actions'
    actions.append(
      this.createActionButton('add_shopping_cart', 'Añadir al carrito', book.id, 'cart'),
      this.createActionButton('edit', 'Editar libro', book.id, 'edit'),
      this.createActionButton('delete', 'Eliminar libro', book.id, 'remove'),
    )

    card.append(imageContainer, body, actions)
    this.booksList.append(card)

    return card
  }

  removeBook(id) {
    const card = this.booksList.querySelector(`[data-book-id="${id}"]`)
    card?.remove()
  }

  updateBook(book, modules) {
    this.removeBook(book.id)
    this.renderBook(book, modules)
  }

  createActionButton(icon, label, id, action) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.action = action
    button.dataset.bookId = id
    button.title = label
    button.setAttribute('aria-label', label)
    button.innerHTML = `<span class="material-icons">${icon}</span>`
    return button
  }

  showMessage(type, message) {
    const alert = document.createElement('div')
    alert.className = `tipo alert alert-${type} alert-dismissible`
    alert.setAttribute('role', 'alert')
    alert.textContent = message

    const closeButton = document.createElement('button')
    closeButton.type = 'button'
    closeButton.textContent = 'x'
    closeButton.setAttribute('aria-label', 'Cerrar')
    closeButton.onclick = () => alert.remove()
    alert.append(closeButton)

    this.messages.append(alert)

    if (type !== 'error') {
      setTimeout(() => alert.remove(), 3000)
    }

    return alert
  }

  getBookData() {
    const formData = new FormData(this.bookForm)

    const bookData = {
      userId: Number(formData.get('userId')) || 2,
      moduleCode: formData.get('moduleCode'),
      publisher: formData.get('publisher').trim(),
      price: Number(formData.get('price')),
      pages: Number(formData.get('pages')),
      status: formData.get('status'),
      photo: formData.get('photo').trim(),
      comments: formData.get('comments').trim(),
      soldDate: formData.get('soldDate'),
    }

    if (this.bookIdInput?.value) {
      bookData.id = Number(this.bookIdInput.value)
    }

    return bookData
  }

  getBookFromForm() {
    return this.getBookData()
  }

  resetForm() {
    this.bookForm.reset()
    this.resetBookForm()
  }

  resetBookForm() {
    if (this.formTitle) this.formTitle.textContent = 'Añadir libro'
    if (this.bookIdField) this.bookIdField.hidden = true
    if (this.bookIdInput) {
      this.bookIdInput.disabled = true
      this.bookIdInput.value = ''
    }
    if (this.userSelect) this.userSelect.value = '2'
  }

  editBook(book) {
    this.formTitle.textContent = 'Editar libro'
    this.bookIdField.hidden = false
    this.bookIdInput.disabled = true
    this.bookIdInput.value = book.id
    this.userSelect.value = book.userId
    this.moduleSelect.value = book.moduleCode
    this.bookForm.elements.publisher.value = book.publisher
    this.bookForm.elements.price.value = book.price
    this.bookForm.elements.pages.value = book.pages
    this.bookForm.elements.photo.value = book.photo
    this.bookForm.elements.soldDate.value = book.soldDate
    this.bookForm.elements.comments.value = book.comments

    const status = this.bookForm.querySelector(`[name="status"][value="${book.status}"]`)
    if (status) status.checked = true
  }

  bindSubmitBook(callback) {
    this.bookForm.addEventListener('submit', (event) => {
      event.preventDefault()
      this.showErrors()

      if (!this.bookForm.checkValidity()) return

      callback(this.getBookData())
    })

    this.bookForm.addEventListener('input', (event) => {
      this.showError(event.target)
    })
  }

  showErrors() {
    const fields = this.bookForm.querySelectorAll('input, select, textarea')
    fields.forEach((field) => this.showError(field))
  }

  clearValidationErrors() {
    this.bookForm.querySelectorAll('[data-error-for]').forEach((error) => {
      error.textContent = ''
    })
  }

  showError(field) {
    if (!field.name || field.disabled) return

    const errorName = field.type === 'radio' ? 'status' : field.name
    const error = this.bookForm.querySelector(`[data-error-for="${errorName}"]`)
    if (error) error.textContent = field.validationMessage
  }

  bindRemoveBook(callback) {
    if (!this.removeBookButton || !this.removeBookInput) return

    this.removeBookButton.addEventListener('click', () => {
      const id = Number(this.removeBookInput.value)

      if (!this.removeBookInput.value || !Number.isInteger(id) || id < 1) {
        this.showMessage('error', 'Indica una ID de libro válida')
        return
      }

      callback(id)
    })
  }

  bindBookActions({ addToCart, editBook, removeBook }) {
    this.booksList.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]')
      if (!button) return

      const id = Number(button.dataset.bookId)
      const action = button.dataset.action
      if (action === 'cart') addToCart(id)
      if (action === 'edit') editBook(id)
      if (action === 'remove') removeBook(id)
    })
  }

  formatDate(date) {
    const [year, month, day] = date.split('-')
    return `${day}/${month}/${year}`
  }
}

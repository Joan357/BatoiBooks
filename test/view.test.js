// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import View from '../src/view/index.js'

const modules = [
  { code: '5021', cliteral: 'Ciberseguridad' },
  { code: '5025', cliteral: 'Inglés' },
]

const users = [{ id: 3, nick: 'Juan' }]

const book = {
  id: 6,
  userId: 3,
  moduleCode: '5021',
  publisher: 'McGraw-Hill',
  price: 75,
  pages: 273,
  status: 'new',
  photo: '/foto.png',
  comments: 'Sense obrir',
  soldDate: '',
}

beforeEach(() => {
  document.body.innerHTML = `
    <div id="messages"></div>
    <div id="list"></div>
    <div id="remove">
      <input id="remove-book-id" type="number">
      <button id="remove-book-button" type="button">Borrar</button>
    </div>
    <div id="form">
      <form id="book-form">
        <select id="userId" name="userId" required></select>
        <select id="moduleCode" name="moduleCode" required></select>
        <span id="moduleCode-error" class="error"></span>
        <input id="publisher" name="publisher" required>
        <span id="publisher-error" class="error"></span>
        <input id="price" name="price" type="number" min="0" step="0.01" required>
        <span id="price-error" class="error"></span>
        <input id="pages" name="pages" type="number" min="1" step="1" required>
        <span id="pages-error" class="error"></span>
        <input id="status-new" name="status" type="radio" value="new" required>
        <span id="status-error" class="error"></span>
        <input id="photo" name="photo">
        <textarea id="comments" name="comments"></textarea>
        <input id="soldDate" name="soldDate" type="date">
      </form>
    </div>
    <div id="about"></div>
    <h2 id="form-title">Añadir libro</h2>
    <div id="book-id-field" hidden><input id="bookId" name="id" disabled></div>
  `
})

afterEach(() => vi.useRealTimers())

describe('View', () => {
  test('guarda las referencias principales del DOM', () => {
    const view = new View()

    expect(view.booksList.id).toBe('list')
    expect(view.about.id).toBe('about')
    expect(view.form.id).toBe('form')
    expect(view.bookForm.id).toBe('book-form')
    expect(view.moduleSelect.id).toBe('moduleCode')
    expect(view.messages.id).toBe('messages')
  })

  test('rellena los select de usuarios y módulos', () => {
    const view = new View()

    view.renderUsers(users)
    view.renderModules(modules)

    expect(view.userSelect.options).toHaveLength(2)
    expect(view.userSelect.options[1].textContent).toBe('Juan (3)')
    expect(view.moduleSelect.options).toHaveLength(3)
    expect(view.moduleSelect.options[1].value).toBe('5021')
  })

  test('crea una tarjeta con la estructura indicada', () => {
    const view = new View()

    view.renderBooks([book], modules)

    const card = document.querySelector('.card')
    expect(card.dataset.bookId).toBe('6')
    expect(card.querySelector('.card-img img').alt).toBe('Libro: 6')
    expect(card.querySelector('h3').textContent).toBe('Ciberseguridad (6)')
    expect(card.textContent).toContain('McGraw-Hill')
    expect(card.textContent).toContain('273 páginas')
    expect(card.textContent).toContain('Estado: new')
    expect(card.textContent).toContain('En venta')
    expect(card.textContent).toContain('75.00 €')

    view.renderBooks([{ ...book, photo: '' }], modules)
    expect(document.querySelector('.card-img img').getAttribute('src')).toBe('/logoBatoi.png')

    view.renderBooks([{ ...book, soldDate: '2023-12-21' }], modules)
    expect(document.querySelector('.card').textContent).toContain('Vendido el 21/12/2023')
  })

  test('actualiza la lista sin duplicar tarjetas y permite borrarlas', () => {
    const view = new View()

    view.renderBooks([book, { ...book, id: 7 }], modules)
    view.renderBooks([book], modules)
    expect(document.querySelectorAll('.card')).toHaveLength(1)

    view.removeBook(6)
    expect(document.querySelectorAll('.card')).toHaveLength(0)
  })

  test('obtiene todos los campos del formulario con sus tipos', () => {
    const view = new View()
    view.renderUsers(users)
    view.renderModules(modules)
    document.querySelector('#userId').value = '3'
    document.querySelector('#moduleCode').value = '5021'
    document.querySelector('#publisher').value = '  Apunts  '
    document.querySelector('#price').value = '12.50'
    document.querySelector('#pages').value = '40'
    document.querySelector('#status-new').checked = true
    document.querySelector('#photo').value = '/foto.png'
    document.querySelector('#comments').value = 'Buen estado'
    document.querySelector('#soldDate').value = '2023-12-21'

    expect(view.getBookData()).toEqual({
      userId: 3,
      moduleCode: '5021',
      publisher: 'Apunts',
      price: 12.5,
      pages: 40,
      status: 'new',
      photo: '/foto.png',
      comments: 'Buen estado',
      soldDate: '2023-12-21',
    })
  })

  test('cierra mensajes informativos y mantiene los errores', () => {
    vi.useFakeTimers()
    const view = new View()

    view.showMessage('info', 'Libro añadido')
    vi.advanceTimersByTime(3000)
    expect(document.querySelector('.alert-info')).toBeNull()

    view.showMessage('error', 'Error de red')
    vi.advanceTimersByTime(3000)
    expect(document.querySelector('.alert-error')).not.toBeNull()
  })

  test('el callback del formulario recibe los datos al enviarlo', () => {
    const view = new View()
    const callback = vi.fn()
    view.renderUsers(users)
    view.renderModules(modules)
    view.bindSubmitBook(callback)

    document.querySelector('#userId').value = '3'
    document.querySelector('#moduleCode').value = '5021'
    document.querySelector('#publisher').value = 'Apunts'
    document.querySelector('#price').value = '12.50'
    document.querySelector('#pages').value = '40'
    document.querySelector('#status-new').checked = true
    document.querySelector('#photo').value = '/foto.png'
    document.querySelector('#comments').value = 'Buen estado'
    document.querySelector('#soldDate').value = '2023-12-21'
    view.bookForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))

    expect(callback).toHaveBeenCalledOnce()
    expect(callback.mock.calls[0][0]).toMatchObject({
      userId: 3,
      moduleCode: '5021',
      price: 12.5,
      pages: 40,
      status: 'new',
    })
  })

  test('el reset limpia el formulario sin eliminarlo', () => {
    const view = new View()
    const form = view.bookForm
    document.querySelector('#publisher').value = 'Apunts'

    form.reset()

    expect(document.querySelector('#book-form')).toBe(form)
    expect(document.querySelector('#publisher').value).toBe('')
  })

  test('el callback de borrado recibe la ID y una ID vacía muestra error', () => {
    const view = new View()
    const callback = vi.fn()
    view.bindRemoveBook(callback)

    document.querySelector('#remove-book-button').click()
    expect(callback).not.toHaveBeenCalled()
    expect(document.querySelector('.alert-error').textContent).toContain('ID de libro válida')

    document.querySelector('#remove-book-id').value = '6'
    document.querySelector('#remove-book-button').click()
    expect(callback).toHaveBeenCalledWith(6)
  })

  test('editar un libro rellena el formulario y reset vuelve al modo añadir', () => {
    const view = new View()
    view.renderUsers(users)
    view.renderModules(modules)
    view.editBook(book)

    expect(document.querySelector('#form-title').textContent).toBe('Editar libro')
    expect(document.querySelector('#book-id-field').hidden).toBe(false)
    expect(document.querySelector('#bookId').value).toBe('6')
    expect(document.querySelector('#publisher').value).toBe('McGraw-Hill')
    expect(document.querySelector('[name="status"]:checked').value).toBe('new')

    view.bookForm.reset()
    expect(document.querySelector('#form-title').textContent).toBe('Añadir libro')
    expect(document.querySelector('#book-id-field').hidden).toBe(true)
  })

  test('muestra mensajes propios para los errores del formulario', () => {
    const view = new View()
    const callback = vi.fn()
    view.bindSubmitBook(callback)

    view.bookForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))

    expect(callback).not.toHaveBeenCalled()
    expect(document.querySelector('#moduleCode-error').textContent).toBe('Selecciona un módulo')
    expect(document.querySelector('#publisher-error').textContent).toBe('La editorial es obligatoria')
    expect(document.querySelector('#price-error').textContent).toBe('El precio es obligatorio')
    expect(document.querySelector('#pages-error').textContent).toBe('El número de páginas es obligatorio')
  })

  test('diferencia precio negativo y páginas no enteras', () => {
    const view = new View()
    view.bookForm.querySelector('#price').value = '-1'
    view.bookForm.querySelector('#pages').value = '2.5'

    view.showErrors()

    expect(document.querySelector('#price-error').textContent).toContain('negativo')
    expect(document.querySelector('#pages-error').textContent).toContain('ser entero')
  })

  test('el error personalizado del módulo se puede poner y quitar', () => {
    const view = new View()

    view.setModuleError('Ya tienes un libro repetido')
    expect(document.querySelector('#moduleCode-error').textContent).toBe('Ya tienes un libro repetido')

    view.setModuleError('')
    expect(document.querySelector('#moduleCode-error').textContent).toBe('Selecciona un módulo')
  })

  test('los botones de cada tarjeta comunican su acción y su ID', () => {
    const view = new View()
    const actions = []
    view.renderBooks([book], modules)
    view.bindBookActions({
      addToCart: (id) => actions.push(['cart', id]),
      editBook: (id) => actions.push(['edit', id]),
      removeBook: (id) => actions.push(['remove', id]),
    })

    document.querySelector('[data-action="cart"]').click()
    document.querySelector('[data-action="edit"]').click()
    document.querySelector('[data-action="remove"]').click()

    expect(actions).toEqual([
      ['cart', 6],
      ['edit', 6],
      ['remove', 6],
    ])
  })
})

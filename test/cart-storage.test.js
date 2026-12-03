// @vitest-environment jsdom

import { beforeEach, describe, expect, test } from 'vitest'
import Cart from '../src/model/cart.class.js'

const book = {
  id: 1,
  userId: 2,
  moduleCode: '5021',
  publisher: 'Apunts',
  price: 12,
  pages: 25,
  status: 'good',
  photo: '',
  comments: '',
  soldDate: '',
}

describe('Carrito en localStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('recupera los libros guardados al abrir la aplicación', () => {
    const firstCart = new Cart()
    firstCart.addItem(book)

    const secondCart = new Cart()
    secondCart.populate()

    expect(secondCart.data).toHaveLength(1)
    expect(secondCart.data[0].id).toBe(1)
  })

  test('actualiza localStorage al eliminar un libro', () => {
    const cart = new Cart()
    cart.addItem(book)
    cart.removeItem(1)

    const savedBooks = JSON.parse(localStorage.getItem('batoibooks-cart'))
    expect(savedBooks).toEqual([])
  })

  test('vacía el carrito y localStorage', () => {
    const cart = new Cart()
    cart.addItem(book)
    cart.clear()

    expect(cart.data).toEqual([])
    expect(JSON.parse(localStorage.getItem('batoibooks-cart'))).toEqual([])
  })
})

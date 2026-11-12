import { describe, expect, test } from 'vitest'
import Book from '../src/model/book.class.js'
import Cart from '../src/model/cart.class.js'

const book = new Book({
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
})

describe('Cart', () => {
  test('empieza vacío y populate no modifica sus datos', () => {
    const cart = new Cart()

    cart.populate()

    expect(cart.data).toEqual([])
  })

  test('añade una copia del libro y puede buscarlo', () => {
    const cart = new Cart()

    cart.addItem(book)

    expect(cart.data).toHaveLength(1)
    expect(cart.getBookById(1)).toBeInstanceOf(Book)
    expect(cart.getBookById(1)).not.toBe(book)
    expect(cart.getBookById(99)).toEqual({})
  })

  test('no permite añadir dos veces el mismo libro', () => {
    const cart = new Cart()
    cart.addItem(book)

    expect(() => cart.addItem(book)).toThrow('ya está en el carrito')
  })

  test('elimina libros y rechaza IDs que no existen', () => {
    const cart = new Cart()
    cart.addItem(book)

    cart.removeItem(1)
    expect(cart.data).toHaveLength(0)
    expect(() => cart.removeItem(1)).toThrow('no está en el carrito')
  })

  test('convierte el contenido a texto', () => {
    const cart = new Cart()
    cart.addItem(book)

    expect(cart.toString()).toContain('1: Apunts (5021) - 12 €')
  })
})

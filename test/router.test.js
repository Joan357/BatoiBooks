// @vitest-environment jsdom

import { beforeEach, describe, expect, test, vi } from 'vitest'
import Router from '../src/services/router.js'

describe('Router', () => {
  let pages

  beforeEach(() => {
    window.location.hash = ''
    document.body.innerHTML = `
      <section id="list"></section>
      <section id="form"></section>
      <section id="about"></section>
      <div id="cart"></div>
    `

    pages = {
      list: document.querySelector('#list'),
      form: document.querySelector('#form'),
      about: document.querySelector('#about'),
      cart: document.querySelector('#cart'),
    }
  })

  test('muestra la lista por defecto', () => {
    const router = new Router({ resetForm: vi.fn() })

    router.start()

    expect(pages.list.classList.contains('hidden')).toBe(false)
    expect(pages.form.classList.contains('hidden')).toBe(true)
    expect(pages.about.classList.contains('hidden')).toBe(true)
  })

  test('muestra la página indicada por el hash', () => {
    window.location.hash = '#about'
    const router = new Router({ resetForm: vi.fn() })

    router.start()

    expect(pages.list.classList.contains('hidden')).toBe(true)
    expect(pages.form.classList.contains('hidden')).toBe(true)
    expect(pages.about.classList.contains('hidden')).toBe(false)
  })

  test('al mostrar el formulario prepara el alta de un libro', () => {
    window.location.hash = '#form'
    const view = { resetForm: vi.fn() }
    const router = new Router(view)

    router.start()

    expect(pages.form.classList.contains('hidden')).toBe(false)
    expect(view.resetForm).toHaveBeenCalledOnce()
  })

  test('un hash desconocido muestra la lista', () => {
    window.location.hash = '#otra-pagina'
    const router = new Router({ resetForm: vi.fn() })

    router.start()

    expect(pages.list.classList.contains('hidden')).toBe(false)
    expect(pages.form.classList.contains('hidden')).toBe(true)
    expect(pages.about.classList.contains('hidden')).toBe(true)
  })

  test('muestra la página del carrito', () => {
    window.location.hash = '#cart'
    const router = new Router({ resetForm: vi.fn() })

    router.start()

    expect(pages.cart.classList.contains('hidden')).toBe(false)
    expect(pages.list.classList.contains('hidden')).toBe(true)
  })
})

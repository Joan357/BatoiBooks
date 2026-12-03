export default class Router {
  constructor(view) {
    this.view = view

    window.addEventListener('hashchange', () => {
      this.showPage()
    })
  }

  start() {
    this.showPage()
  }

  showPage() {
    const list = document.querySelector('#list')
    const form = document.querySelector('#form')
    const about = document.querySelector('#about')
    const cart = document.querySelector('#cart')

    ;[list, form, about, cart].forEach((page) => page?.classList.add('hidden'))

    const route = window.location.hash.substring(1)

    if (route === 'form') {
      form.classList.remove('hidden')
      this.view.resetForm()
    } else if (route === 'about') {
      about.classList.remove('hidden')
    } else if (route === 'cart' && cart) {
      cart.classList.remove('hidden')
    } else {
      list.classList.remove('hidden')
    }
  }
}

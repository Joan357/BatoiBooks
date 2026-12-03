import './style.css'
import Controller from './controller/index.js'
import Router from './services/router.js'

function renderPage() {
  document.querySelector('#app').innerHTML = `
    <header>
      <img src="/logoBatoi.png" alt="Logo de Batoi" />
      <h1>BatoiBooks</h1>
      <nav>
        <a href="#list">Ver Libros</a>
        <a href="#form">Añadir Libro</a>
        <a href="#cart">Carrito</a>
        <a href="#about">Acerca de...</a>
      </nav>
    </header>

    <div id="messages"></div>

    <main>
      <section id="list">
        <h2>Libros</h2>
      </section>

      <section id="form">
        <h2 id="form-title">Añadir libro</h2>
        <form id="book-form" novalidate>
          <div id="book-id-field" hidden>
            <label for="bookId">Id:</label>
            <input id="bookId" name="id" type="number" disabled />
          </div>
          <div hidden>
            <label for="userId">Usuario:</label>
            <select id="userId" name="userId">
              <option value="2" selected>Usuario actual</option>
            </select>
          </div>
          <label for="moduleCode">Módulo:</label>
          <select id="moduleCode" name="moduleCode" required>
            <option value="">-Selecciona un módulo-</option>
          </select>
          <span id="moduleCode-error" class="error"></span>
          <label for="publisher">Editorial:</label>
          <input id="publisher" name="publisher" required />
          <span id="publisher-error" class="error"></span>
          <label for="price">Precio:</label>
          <input id="price" name="price" type="number" min="0" step="0.01" required />
          <span id="price-error" class="error"></span>
          <label for="pages">Páginas:</label>
          <input id="pages" name="pages" type="number" min="1" step="1" required />
          <span id="pages-error" class="error"></span>
          <label for="photo">Foto:</label>
          <input id="photo" name="photo" type="text" />
          <label for="soldDate">Fecha de venta:</label>
          <input id="soldDate" name="soldDate" type="date" />
          <fieldset>
            <legend>Estado:</legend>
            <label><input type="radio" name="status" value="new" required checked /> Nuevo</label>
            <label><input type="radio" name="status" value="good" required /> Bueno</label>
            <label><input type="radio" name="status" value="bad" required /> Malo</label>
          </fieldset>
          <span id="status-error" class="error"></span>
          <label for="comments">Comentarios:</label>
          <textarea id="comments" name="comments"></textarea>
          <button type="submit">Guardar</button>
          <button type="reset">Reset</button>
        </form>
      </section>

      <section id="about">
        <h2>Acerca de...</h2>
        <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</p>
      </section>

      <div id="cart">
        <h2>Carrito</h2>
        <div id="cart-list"></div>
        <button id="buy-cart" type="button">Realizar la compra</button>
        <button id="empty-cart" type="button">Vaciar carrito</button>
      </div>
    </main>

    <footer>Juan Segura - DWEC</footer>
  `

  const myController = new Controller()
  myController.init()

  const router = new Router(myController.view)

  router.start()
}

document.addEventListener('DOMContentLoaded', renderPage)

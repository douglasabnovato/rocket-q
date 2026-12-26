/*
 * errors.js (middleware) · páginas 404 e 500; nunca expõe detalhes internos.
 */

const { AppError } = require('../lib/errors')

/* Rota não encontrada. */
function notFound(req, res) {
    res.status(404).render('error', { title: 'Página não encontrada', message: 'Confira o endereço digitado.' })
}

/* Erros de domínio viram a página com a mensagem; os demais viram 500 genérico. */
function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error)
    if (error.status && error.status < 500) {
        // Só a mensagem do domínio vai para a tela; a do Express é técnica e em inglês.
        const title = error instanceof AppError ? error.message : 'Não foi possível ler o pedido'
        return res.status(error.status).render('error', { title, message: 'Volte para o início e tente de novo.' })
    }
    console.error(error)
    res.status(500).render('error', { title: 'Algo deu errado', message: 'Tente novamente em instantes.' })
}

module.exports = { notFound, errorHandler }
/* fim de middleware/errors.js */

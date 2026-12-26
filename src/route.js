/*
 * route.js · rotas da aplicação (URLs originais mantidas).
 */
const express = require('express')
const rateLimit = require('express-rate-limit')

/* Monta o roteador com os controllers injetados. */
function createRouter({ roomController, questionController }) {
    const route = express.Router()
    /* Limite por minuto e por endereço, com a página de erro em português. */
    const perMinute = (limit, options = {}) => rateLimit({
        windowMs: 60 * 1000,
        limit,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        handler: (req, res) => res.status(429).render('error', {
            title: 'Muitas tentativas',
            message: 'Aguarde um minuto e tente novamente.'
        }),
        ...options
    })
    const createLimit = perMinute(10)
    /* Só a senha errada conta: quem apresenta pode marcar mais de 10 perguntas por minuto. */
    const passwordLimit = perMinute(10, {
        skipSuccessfulRequests: true,
        requestWasSuccessful: (req, res) => !res.locals.wrongPassword
    })
    /* Folgado de propósito: o público de um auditório costuma sair pelo mesmo endereço. */
    const questionLimit = perMinute(120)

    route.get('/', (req, res) => res.render('index', { page: 'enter-room', error: null }))
    route.get('/create-pass', (req, res) => res.render('index', { page: 'create-pass', error: null }))

    route.post('/create-room', createLimit, roomController.create)
    route.get('/room/:room', roomController.open)
    route.get('/room/:room/questions.json', roomController.questionsJson)
    route.post('/enterroom', roomController.enter)

    route.post('/question/create/:room', questionLimit, questionController.create)
    route.post('/question/:room/:question/:action', passwordLimit, questionController.index)

    return route
}

module.exports = createRouter
/* fim de route.js */

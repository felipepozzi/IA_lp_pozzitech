# Integração WhatsApp — Atendimento Central (marcador de origem)

> Escrito pelo repo `ia_imob_pozzibon` em 2026-07-02. Rode as correções abaixo aqui, no repo `IA_lp_pozzitech`.

## Contexto

O número comercial **`5511912840493`** (WABA "Pozzitech") agora tem um **chatbot recepcionista** rodando no sistema do **Pozzi Imob** (outro repositório). Esse bot atende leads dos **dois produtos** — Pozzi Imob *e* Pozzitech — pelo **mesmo número**.

Como o número é único, o sistema identifica de qual produto o lead veio pelo **texto da mensagem pré-preenchida** do link `wa.me`. Cada landing precisa incluir um **marcador** nessa mensagem.

**Esta landing NÃO precisa de webhook, backend, API ou banco novo.** Todo o atendimento (bot, histórico, notificação, painel) roda no imob. Aqui só precisa que o link mande a mensagem com o marcador certo.

---

## Estado atual (já verificado neste repo)

| Item | Local | Situação |
|---|---|---|
| Botão flutuante de WhatsApp | `src/views/partials/whatsapp-button.ejs` | ✅ já existe |
| Número | `src/controllers/homeController.js` (~linha 20) | ✅ já é `5511912840493` (correto — é a WABA com bot) |
| Mensagem pré-preenchida | `src/controllers/homeController.js` (~linha 21) | ⚠️ hoje: *"Olá! Gostaria de agendar um diagnóstico gratuito de Automação com IA."* — **não contém o marcador "Pozzitech"** |

Ou seja: já aponta pro número certo. Falta só o marcador de origem.

---

## Correção necessária (1 linha)

O parser do imob procura a palavra **"Pozzitech"** (case-insensitive) no texto da primeira mensagem pra fixar `origem = pozzitech` de forma **determinística**. Basta a mensagem conter essa palavra.

### Editar `src/controllers/homeController.js` (~linha 21)

De:
```js
message: "Olá! Gostaria de agendar um diagnóstico gratuito de Automação com IA."
```
Para:
```js
message: "Olá! Vim pela Pozzitech e gostaria de um diagnóstico gratuito de Automação com IA."
```

Mantenha a linha do `number` como está — `5511912840493` já é o correto.

---

## Recomendado (opcional): parametrizar via `.env`

Hoje número e mensagem estão hardcoded no controller. Pra facilitar mudanças futuras sem editar código:

1. Em `.env.example` e `.env`, adicionar:
```
WHATSAPP_NUMBER=5511912840493
WHATSAPP_MESSAGE=Olá! Vim pela Pozzitech e gostaria de um diagnóstico gratuito de Automação com IA.
```
2. No `src/controllers/homeController.js`, trocar os valores fixos por:
```js
number:  process.env.WHATSAPP_NUMBER  || '5511912840493',
message: process.env.WHATSAPP_MESSAGE || 'Olá! Vim pela Pozzitech e gostaria de um diagnóstico gratuito de Automação com IA.',
```

---

## Regra de ouro do marcador

- A mensagem do link **precisa conter a palavra "Pozzitech"**. Só isso.
- Não precisa de código técnico visível (nada de `#PZT` ou `[ref]`) — a palavra natural "Pozzitech" já basta.
- Pode ser qualquer frase, desde que contenha "Pozzitech".

(No lado do imob, o botão da landing do Pozzi Imob usa o marcador "Pozzi Imob" pelo mesmo motivo.)

---

## Como testar

1. Rode a landing e clique no botão flutuante de WhatsApp.
2. Confirme que o WhatsApp abre com a mensagem contendo **"Pozzitech"**.
3. Fim a fim (após o imob estar no ar): envie a mensagem. No painel master do imob (`/master/atendimento`), a conversa deve aparecer com **origem = Pozzitech**, e o bot deve responder já focado em automação.

---

## ⚠️ Importante

- **Não mude o número** `5511912840493` — é a WABA com o chatbot. Trocar quebra a integração.
- Esse número está na **Cloud API oficial**: não dá pra usá-lo no app do WhatsApp no celular (fica "preso" na API). Respostas manuais são feitas pelo painel master do imob.

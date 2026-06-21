Chat System - Distributed Real-Time Messaging
Backend (chat-api)

# Visão Geral

Backend responsável por autenticação, WebSocket em tempo real, gerenciamento de salas, publicação de mensagens em fila, persistência em banco de dados e distribuição de eventos via Redis Pub/Sub.

O sistema foi projetado para suportar arquitetura distribuída, permitindo escalabilidade horizontal através de múltiplas instâncias da API.

# Tecnologias Utilizadas
Node.js
Express
Socket.IO
MongoDB (Mongoose)
Redis (Pub/Sub)
AWS SQS
JWT (autenticação)

# Funcionalidades
Autenticação via JWT
Criação e entrada em salas (rooms)
Comunicação em tempo real via WebSocket
Envio de mensagens para fila SQS
Persistência de mensagens no MongoDB
Broadcast distribuído via Redis Pub/Sub
Controle de usuários conectados por sala


# Variáveis de Ambiente (.env)
PORT=3000

JWT_SECRET=your_jwt_secret

MONGO_URI=mongodb://localhost:27017/chat

REDIS_URL=redis://localhost:6379

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
SQS_QUEUE_URL=your_queue_url


# Instalação
npm install


# Execução
npm run dev

Servidor disponível em:

http://localhost:3000


# Eventos WebSocket

Cliente para servidor:

join_room
send_message

Servidor para cliente:

new_message
room_users
message_sent

# Fluxo de Mensagem
Cliente envia mensagem via WebSocket
Backend valida usuário via JWT
Mensagem é enviada para SQS
Mensagem é salva no MongoDB
Mensagem é publicada no Redis
Redis distribui para todas instâncias
WebSocket envia para os clientes da sala

# Observações Arquiteturais
O WebSocket não é responsável por persistência
Redis é utilizado para sincronização entre múltiplas instâncias
SQS desacopla processamento de mensagens
MongoDB mantém histórico de mensagens

## API Testing (Thunder Client / Postman)
1. Criar usuário (login)

Endpoint:

POST /auth/login

Body:

{
  "username": "Andrei"
}

Resposta:

{
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": "uuid",
      "username": "Andrei"
    }
  }
}

2. Criar / entrar em uma sala

No sistema atual, a sala não precisa ser criada via API separada.

Ela é criada automaticamente quando o usuário entra via WebSocket.

Entrada na sala (WebSocket)

Evento:

join_room

Payload:

{
  "roomId": "1"
}
Resumo do fluxo
Usuário faz login → recebe token
Frontend conecta no WebSocket usando token
Usuário entra em uma sala via join_room
Se a sala não existir, ela é criada automaticamente no backend
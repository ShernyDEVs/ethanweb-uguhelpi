// Mensajes de ejemplo para probar el scroll inteligente offline
export const sampleMessages = [
  {
    id: 1,
    content: "¡Hola a todos! ¿Cómo están?",
    createdAt: new Date(Date.now() - 600000).toISOString(), // 10 minutos atrás
    author: {
      id: 1,
      username: "ana",
      displayName: "Ana García"
    }
  },
  {
    id: 2,
    content: "Todo bien por aquí, trabajando en el nuevo proyecto",
    createdAt: new Date(Date.now() - 480000).toISOString(), // 8 minutos atrás
    author: {
      id: 2,
      username: "carlos",
      displayName: "Carlos López"
    }
  },
  {
    id: 3,
    content: "¿Alguien ha probado las nuevas funciones de scroll?",
    createdAt: new Date(Date.now() - 360000).toISOString(), // 6 minutos atrás
    author: {
      id: 3,
      username: "maria",
      displayName: "María Rodriguez"
    }
  },
  {
    id: 4,
    content: "Sí, el scroll inteligente funciona genial! 🚀",
    createdAt: new Date(Date.now() - 240000).toISOString(), // 4 minutos atrás
    author: {
      id: 4,
      username: "elena",
      displayName: "Elena Martín"
    }
  },
  {
    id: 5,
    content: "Me encanta el diseño glassmorphism de la app",
    createdAt: new Date(Date.now() - 180000).toISOString(), // 3 minutos atrás
    author: {
      id: 5,
      username: "marco",
      displayName: "Marco Silva"
    }
  },
  {
    id: 6,
    content: "¿Cuándo habrá nuevas funciones?",
    createdAt: new Date(Date.now() - 120000).toISOString(), // 2 minutos atrás
    author: {
      id: 1,
      username: "ana",
      displayName: "Ana García"
    }
  },
  {
    id: 7,
    content: "Pronto tendremos muchas novedades 🎉",
    createdAt: new Date(Date.now() - 60000).toISOString(), // 1 minuto atrás
    author: {
      id: 2,
      username: "carlos",
      displayName: "Carlos López"
    }
  },
  {
    id: 8,
    content: "¡Increíble! No puedo esperar",
    createdAt: new Date(Date.now() - 30000).toISOString(), // 30 segundos atrás
    author: {
      id: 3,
      username: "maria",
      displayName: "María Rodriguez"
    }
  }
]

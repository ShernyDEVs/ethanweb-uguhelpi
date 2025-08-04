import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function seedMessages() {
  try {
    // Obtener algunos usuarios para crear mensajes
    const users = await prisma.user.findMany()
    
    if (users.length === 0) {
      console.log('No se encontraron usuarios. Crea usuarios primero.')
      return
    }

    // Crear mensajes de ejemplo
    const sampleMessages = [
      {
        content: "¡Hola a todos! ¿Cómo están?",
        authorId: users[0].id,
      },
      {
        content: "Todo bien por aquí, trabajando en el nuevo proyecto",
        authorId: users[Math.min(1, users.length - 1)].id,
      },
      {
        content: "Excelente! Me encanta el diseño liquid glass",
        authorId: users[0].id,
      },
      {
        content: "¡Qué genial se ve esto! El chat funciona en tiempo real",
        authorId: users[Math.min(1, users.length - 1)].id,
      },
      {
        content: "Definitivamente este sistema está muy profesional",
        authorId: users[0].id,
      },
    ]

    // Verificar si ya existen mensajes
    const existingMessages = await prisma.message.count()
    
    if (existingMessages > 0) {
      console.log(`Ya existen ${existingMessages} mensajes en la base de datos.`)
      return
    }

    console.log('Creando mensajes de ejemplo...')
    
    for (const messageData of sampleMessages) {
      await prisma.message.create({
        data: messageData
      })
      // Pequeña pausa para que tengan diferentes timestamps
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    console.log('✅ Mensajes de ejemplo creados exitosamente!')
    
    // Mostrar los mensajes creados
    const messages = await prisma.message.findMany({
      include: {
        author: {
          select: {
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })
    
    console.log('\n📨 Mensajes en la base de datos:')
    messages.forEach((msg, index) => {
      console.log(`${index + 1}. ${msg.author.email}: "${msg.content}"`)
    })

  } catch (error) {
    console.error('Error creando mensajes:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedMessages()

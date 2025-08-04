import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPosts() {
  try {
    // Buscar el primer usuario para asignar los posts
    const user = await prisma.user.findFirst();
    
    if (!user) {
      console.log('No hay usuarios en la base de datos. Primero debes registrar un usuario.');
      return;
    }

    console.log('Creando posts de ejemplo...');

    const posts = [
      {
        content: "¡Hola! Este es mi primer post en esta red social. Estoy emocionado de probar esta nueva funcionalidad. 🚀",
        authorId: user.id
      },
      {
        content: "Trabajando en nuevos diseños con efectos glassmorphism. La combinación de transparencias y blur está quedando increíble. ¿Qué opinan del liquid glass design?",
        authorId: user.id
      },
      {
        content: "Tip del día: La consistencia en el diseño es clave para una buena experiencia de usuario. Cada elemento debe tener su propósito y lugar. ✨",
        authorId: user.id
      },
      {
        content: "¿Alguna vez han notado cómo los pequeños detalles pueden hacer una gran diferencia en una interfaz? Los micro-interactions son el alma del diseño moderno.",
        authorId: user.id
      }
    ];

    for (const postData of posts) {
      await prisma.post.create({
        data: postData
      });
    }

    console.log('✅ Posts de ejemplo creados exitosamente!');
    
    // Mostrar el resumen
    const totalPosts = await prisma.post.count();
    console.log(`📊 Total de posts en la base de datos: ${totalPosts}`);

  } catch (error) {
    console.error('❌ Error creando posts de ejemplo:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedPosts();

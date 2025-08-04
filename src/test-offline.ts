// Script para probar el modo offline
// Este script simula problemas de conexión a la base de datos

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://invalid:invalid@invalid:5432/invalid' // URL inválida para simular offline
    }
  }
})

export async function testOfflineMode() {
  try {
    console.log('🔍 Probando conexión a BD inválida...')
    await prisma.user.findFirst()
    console.log('✅ Conexión exitosa (inesperado)')
  } catch (error: any) {
    console.log('❌ Error de conexión (esperado):', error.message)
    
    // Verificar si es el tipo de error que manejamos
    if (error.message.includes('connect') || 
        error.message.includes('timeout') || 
        error.message.includes('database')) {
      console.log('🔌 Detectado como problema de BD - modo offline activado')
      return true
    }
    
    return false
  }
}

// Solo ejecutar si es llamado directamente
if (require.main === module) {
  testOfflineMode().then(result => {
    console.log('Resultado test offline:', result)
    process.exit(0)
  })
}

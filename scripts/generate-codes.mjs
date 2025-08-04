// Script para generar códigos de invitación desde la terminal
// Usar: node scripts/generate-codes.mjs [cantidad]

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Función para generar un código aleatorio
function generateInvitationCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

async function generateCodes(quantity = 1) {
  try {
    console.log(`🎫 Generando ${quantity} código(s) de invitación...`)
    
    const codes = []
    
    for (let i = 0; i < quantity; i++) {
      let code = generateInvitationCode()
      
      // Verificar que el código no exista ya
      let existingCode = await prisma.invitationCode.findUnique({
        where: { code }
      })
      
      // Si existe, generar uno nuevo
      while (existingCode) {
        code = generateInvitationCode()
        existingCode = await prisma.invitationCode.findUnique({
          where: { code }
        })
      }

      // Crear el código en la base de datos
      const newCode = await prisma.invitationCode.create({
        data: { code }
      })
      
      codes.push(newCode)
      console.log(`✅ Código generado: ${newCode.code}`)
    }

    console.log(`\n🎉 ¡${codes.length} código(s) generado(s) exitosamente!`)
    console.log('\n📋 Códigos generados:')
    codes.forEach(code => {
      console.log(`   ${code.code}`)
    })
    
    console.log('\n💡 Usa cualquiera de estos códigos para registrarte!')
    
  } catch (error) {
    console.error('❌ Error generando códigos:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Obtener cantidad de argumentos de línea de comandos
const quantity = parseInt(process.argv[2]) || 1

if (quantity < 1 || quantity > 50) {
  console.error('❌ La cantidad debe ser entre 1 y 50')
  process.exit(1)
}

generateCodes(quantity)

# ARTIFACTS.md


**Enfoque**: Utilicé IA principalmente como **asistente de consulta y documentación**, no como generador automático de código. El desarrollo fue realizado por mí con apoyo puntual de IA para consultas específicas.

**Prompts principales**:
1. "quiero realizarlo en typescript" - Para consulta sobre migración

## Proceso de Desarrollo

### Análisis y Decisiones Técnicas (Por mí)
- **Selección de desafíos**: Elegí A (Seguridad) y C (Performance) por su complejidad técnica
- **Arquitectura**: Decidí usar TypeScript para mejor type safety
- **Estructura de proyecto**: Organización modular siguiendo buenas prácticas

### Consultas Específicas a IA
1. **Configuración TypeScript**: Consulté sobre tsconfig.json óptimo para Node.js + Express
2. **Tipos de Express**: Verificación de interfaces correctas para Request/Response
3. **Testing patterns**: Validación de approach para mocking en TypeScript

## Desafío A: Seguridad - authSigned

### Implementación (Por mí)
- **Análisis de requisitos**: Interpreté especificaciones de HMAC SHA256
- **Implementación de seguridad**: 
  - Validación de headers en cascada
  - Cálculo de ventana de tiempo (5 minutos)
  - Función `constantTimeCompare()` para prevenir timing attacks
- **Manejo de errores**: Códigos HTTP apropiados y mensajes descriptivos

### Consultas a IA
- **Sintaxis crypto.createHmac()**: Verificación de parámetros correctos
- **Tipos TypeScript**: Confirmación de tipos para Express middleware
- **Best practices**: Validación de approach de comparación en tiempo constante

### Validaciones Realizadas (Por mí)
- **Testing manual**: Generación de firmas válidas con openssl
- **Edge cases**: Timestamps inválidos, headers faltantes
- **Security review**: Verificación de vulnerabilidades potenciales

## Desafío C: Performance - productSummaryLinear

### Consultas a IA
- **Map vs Object**: Confirmación de que Map es mejor para claves dinámicas
- **TypeScript generics**: Verificación de sintaxis `Map<K, V>`
- **Array methods**: Validación de que `.sort()` mantiene tipado

## Tests en TypeScript

### Desarrollo de Tests (Por mí)
- **Strategy**: Cobertura completa de casos positivos y negativos
- **Mocking**: Implementación de MockRequest/MockResponse para Express
- **Test data**: Generación de casos de test realistas

### Consultas a IA
- **Mock interfaces**: Verificación de compatibilidad con tipos Express
- **Node.js test runner**: Confirmación de sintaxis para assertions
- **TypeScript casting**: Validación de approach `as unknown as Type`

### Resolución de Problemas (Por mí)
- **Issue**: Conflicto de tipos en MockRequest.header()
- **Solución**: Cambié tipo de retorno a `string | string[] | undefined`
- **Issue**: Tests fallando por mock incorrecto
- **Solución**: Mejoré implementación de mockRes() con proper binding

## Tiempo Invertido

**Total: ~65 minutos**
- Análisis y planificación: 10 min
- Setup TypeScript: 10 min  
- Implementación Desafío A: 30 min
- Implementación Desafío C: 10 min
- Tests y debugging: 5 min


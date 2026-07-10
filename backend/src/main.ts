import fastify from 'fastify'

const server = fastify()

server.get('/ping', async (request, reply) => {
  return 'Hello World'
})

server.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 8080) }, (err, address) => {
  if (err) {
    console.error(err)
    process.exit(1)
  }
  console.log(`Server listening at ${address}`)
})
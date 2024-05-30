import express from 'express'

const app = express()
const port = 8080

app.post('/query', async (req, res) => {
  const response = await fetch('https://loripsum.net/api/plaintext')
  const answer = await response.text()

  setTimeout(() => {
    res.header('Access-Control-Allow-Origin', '*').send(answer)
  }, 1000)
})

app.listen(port, () => {
  console.log(`Mocking responses on port ${port}`)
})

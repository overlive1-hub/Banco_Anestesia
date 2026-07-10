// Importa preguntas_banco.json a Supabase.
// Corre UNA VEZ (o cuando quieras reemplazar todo el banco por el JSON):
//   npm run import-questions
//
// Usa la service role key (SUPABASE_SERVICE_ROLE_KEY en .env.local), que
// se salta las políticas de RLS. Por eso este script solo debe correr en
// tu máquina, nunca en el navegador ni en Vercel.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: join(__dirname, '..', '.env.local') })

const url = process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error(
    'Faltan VITE_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local'
  )
  process.exit(1)
}

const supabase = createClient(url, serviceKey)

const raw = readFileSync(join(__dirname, '..', 'preguntas_banco.json'), 'utf-8')
const data = JSON.parse(raw)

async function main() {
  const topicRows = data.topics.map((name) => ({ id: name, name }))
  const { error: topicsError } = await supabase
    .from('topics')
    .upsert(topicRows, { onConflict: 'id' })

  if (topicsError) {
    console.error('Error insertando temas:', topicsError.message)
    process.exit(1)
  }
  console.log(`Temas importados: ${topicRows.length}`)

  const questionRows = data.questions.map((q) => ({
    id: q.id,
    topic_id: q.topic,
    question: q.question,
    options: q.options,
    correct_index: q.correct_index,
    hint: q.hint ?? null,
    explanation_correct: q.explanation_correct ?? null,
    explanation_wrong: q.explanation_wrong ?? null,
    reference: q.reference ?? null
  }))

  const { error: questionsError } = await supabase
    .from('questions')
    .upsert(questionRows, { onConflict: 'id' })

  if (questionsError) {
    console.error('Error insertando preguntas:', questionsError.message)
    process.exit(1)
  }
  console.log(`Preguntas importadas: ${questionRows.length}`)
}

main()

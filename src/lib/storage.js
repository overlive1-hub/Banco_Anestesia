import { supabase } from './supabaseClient'

const CACHE_KEY = 'banco:questions:v1'
const PROGRESS_KEY = 'banco:progress:v1'

// ---- Banco de preguntas (con copia local para modo offline) ----

export function loadCachedBank() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveCachedBank(bank) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(bank))
}

// Intenta traer datos frescos de Supabase; si no hay red, usa la copia
// guardada la última vez que sí hubo conexión.
export async function getBank() {
  try {
    const [{ data: topics, error: topicsError }, { data: questions, error: questionsError }] =
      await Promise.all([
        supabase.from('topics').select('*').order('created_at'),
        supabase.from('questions').select('*').order('id')
      ])

    if (topicsError) throw topicsError
    if (questionsError) throw questionsError

    const bank = { topics, questions, fetchedAt: new Date().toISOString() }
    saveCachedBank(bank)
    return { bank, fromCache: false }
  } catch (err) {
    const cached = loadCachedBank()
    if (cached) return { bank: cached, fromCache: true }
    throw err
  }
}

// ---- Progreso del alumno (Leitner), guardado en este dispositivo ----

export function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
}

export function getEntry(progress, questionId) {
  return (
    progress[questionId] ?? {
      box: 1,
      timesCorrect: 0,
      timesWrong: 0,
      lastResult: null,
      lastSeen: null
    }
  )
}

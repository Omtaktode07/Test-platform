import { createSlice } from '@reduxjs/toolkit'
import { questions } from './questions'

const initialState = {
  candidateId: '',
  status: 'login', // login | permissions | running | submitted
  currentQuestion: 0,
  answers: {},
  reviewed: [],
  visited: [0],
  remainingSeconds: 45 * 60,
  result: null,
}

const assessmentSlice = createSlice({
  name: 'assessment',
  initialState,
  reducers: {
    loginCandidate(state, action) {
      state.candidateId = action.payload
      state.status = 'permissions'
    },
    startAssessment(state) {
      state.status = 'running'
    },
    goToQuestion(state, action) {
      const index = action.payload
      if (index < 0 || index >= questions.length) return
      state.currentQuestion = index
      if (!state.visited.includes(index)) state.visited.push(index)
    },
    saveAnswer(state, action) {
      const { questionIndex, answerIndex } = action.payload
      state.answers[questionIndex] = answerIndex
    },
    clearAnswer(state, action) {
      delete state.answers[action.payload]
    },
    toggleReview(state, action) {
      const index = action.payload
      state.reviewed = state.reviewed.includes(index)
        ? state.reviewed.filter((item) => item !== index)
        : [...state.reviewed, index]
    },
    tick(state) {
      if (state.remainingSeconds > 0 && state.status === 'running') {
        state.remainingSeconds -= 1
      }
    },
    submitAssessment(state) {
      const attempted = Object.keys(state.answers).length
      const correct = Object.entries(state.answers).filter(
        ([index, answer]) => questions[Number(index)].correctAnswer === answer,
      ).length
      const incorrect = attempted - correct
      state.result = {
        attempted,
        correct,
        incorrect,
        score: Number((correct - incorrect * 0.33).toFixed(2)),
        total: questions.length,
      }
      state.status = 'submitted'
    },
    resetAssessment() {
      return initialState
    },
  },
})

export const {
  loginCandidate,
  startAssessment,
  goToQuestion,
  saveAnswer,
  clearAnswer,
  toggleReview,
  tick,
  submitAssessment,
  resetAssessment,
} = assessmentSlice.actions

export default assessmentSlice.reducer
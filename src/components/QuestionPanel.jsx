import { useDispatch, useSelector } from 'react-redux'
import { ArrowLeft, ArrowRight, Flag, Eraser, Send } from 'lucide-react'
import { clearAnswer, goToQuestion, saveAnswer, submitAssessment, toggleReview } from '../features/assessment/assessmentSlice'
import { questions } from '../features/assessment/questions'

export default function QuestionPanel({ onSubmit }) {
  const dispatch = useDispatch()
  const { currentQuestion, answers, reviewed } = useSelector((state) => state.assessment)
  const question = questions[currentQuestion]
  const selected = answers[currentQuestion]
  const isReviewed = reviewed.includes(currentQuestion)
  const last = currentQuestion === questions.length - 1

  function next() {
    if (!last) dispatch(goToQuestion(currentQuestion + 1))
  }

  return (
    <main className="min-w-0 p-3 sm:p-4">
      <section className="flex min-h-[570px] flex-col border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-6 text-sm font-bold">Question Number: {currentQuestion + 1} of {questions.length}</div>
        <p className="max-w-5xl whitespace-pre-line text-[15px] leading-7 text-slate-900 sm:text-base">{question.text}</p>
        <div className="my-6 grid max-w-4xl gap-2">
          {question.options.map((option, index) => (
            <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm leading-6 transition hover:border-sky-300 hover:bg-sky-50 ${selected === index ? 'border-sky-500 bg-sky-50' : 'border-transparent'}`}>
              <input type="radio" name={`question-${question.id}`} checked={selected === index} onChange={() => dispatch(saveAnswer({ questionIndex: currentQuestion, answerIndex: index }))} className="mt-1 accent-sky-700" />
              <span>{String.fromCharCode(65 + index)}. {option}</span>
            </label>
          ))}
        </div>
        <div className="mt-auto border-t border-slate-200 pt-4">
          <p className="mb-3 font-bold">Your Answer:</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { dispatch(toggleReview(currentQuestion)); next() }} className="inline-flex items-center gap-2 rounded border border-slate-300 px-3 py-2 text-xs font-bold hover:bg-slate-50 sm:text-sm"><Flag size={15} />{isReviewed ? 'Remove Review & Next' : 'Mark for Review & Next'}</button>
            <button onClick={() => dispatch(clearAnswer(currentQuestion))} className="inline-flex items-center gap-2 rounded border border-slate-300 px-3 py-2 text-xs font-bold hover:bg-slate-50 sm:text-sm"><Eraser size={15} />Clear Response</button>
            <div className="flex-1" />
            <button disabled={currentQuestion === 0} onClick={() => dispatch(goToQuestion(currentQuestion - 1))} className="inline-flex items-center gap-2 rounded border border-slate-300 px-3 py-2 text-xs font-bold sm:text-sm"><ArrowLeft size={15} />Previous</button>
            {!last ? (
              <button onClick={next} className="inline-flex items-center gap-2 rounded bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 sm:text-sm">Save & Next <ArrowRight size={15} /></button>
            ) : (
              <button onClick={onSubmit} className="inline-flex items-center gap-2 rounded bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 sm:text-sm"><Send size={15} />Submit Test</button>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
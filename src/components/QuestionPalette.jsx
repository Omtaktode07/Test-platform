import { useDispatch, useSelector } from 'react-redux'
import { goToQuestion } from '../features/assessment/assessmentSlice'
import { questions } from '../features/assessment/questions'

export default function QuestionPalette() {
  const dispatch = useDispatch()
  const { answers, reviewed, visited, currentQuestion } = useSelector((state) => state.assessment)

  return (
    <aside className="border-l border-slate-200 bg-sky-50 p-3">
      <div className="mb-3 flex items-center gap-3 bg-white p-3">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-slate-200 text-xl">👤</div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{useSelector((state) => state.assessment.candidateId)}</p>
          <p className="text-xs text-slate-500">Assessment in progress</p>
        </div>
      </div>
      <div className="mb-3 border border-slate-200 bg-white p-3">
        <h3 className="mb-2 text-sm font-bold">Legend</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <Legend color="bg-emerald-600" label="Answered" />
          <Legend color="bg-red-500" label="Not answered" />
          <Legend color="bg-slate-400" label="Not visited" />
          <Legend color="bg-purple-600 rounded-full" label="Review" />
        </div>
      </div>
      <h3 className="-mx-3 mb-3 bg-sky-700 px-3 py-2 text-sm font-bold text-white">Technical Section · Choose a Question</h3>
      <div className="grid grid-cols-4 gap-2">
        {questions.map((question, index) => {
          const answered = answers[index] !== undefined
          const isReviewed = reviewed.includes(index)
          const isVisited = visited.includes(index)
          let color = 'bg-slate-400'
          if (answered && isReviewed) color = 'bg-gradient-to-br from-emerald-600 to-purple-600'
          else if (answered) color = 'bg-emerald-600'
          else if (isReviewed) color = 'bg-purple-600 rounded-full'
          else if (!isVisited) color = 'bg-slate-400'
          else color = 'bg-red-500'
          return (
            <button key={question.id} onClick={() => dispatch(goToQuestion(index))} className={`h-11 rounded text-sm font-bold text-white ${color} ${currentQuestion === index ? 'outline outline-2 outline-offset-2 outline-sky-900' : ''}`} title={`Question ${index + 1}`}>
              {index + 1}
            </button>
          )
        })}
      </div>
    </aside>
  )
}

function Legend({ color, label }) {
  return <div className="flex items-center gap-2"><span className={`h-5 w-5 rounded ${color}`} />{label}</div>
}
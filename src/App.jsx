import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Calculator as CalculatorIcon,
  Clock3,
  FileText,
  Info,
  ShieldCheck,
} from "lucide-react";
import Modal from "./components/Modal";
import Calculator from "./components/Calculator";
import QuestionPalette from "./components/QuestionPalette";
import QuestionPanel from "./components/QuestionPanel";
import {
  loginCandidate,
  startAssessment,
  submitAssessment,
  tick,
} from "./features/assessment/assessmentSlice";

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function App() {
  const dispatch = useDispatch();
  const assessment = useSelector((state) => state.assessment);
  const [candidateId, setCandidateId] = useState("");
  const [password, setPassword] = useState("");
  const [cameraGranted, setCameraGranted] = useState(false);
  const [fullscreenGranted, setFullscreenGranted] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [showCalculator, setShowCalculator] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showPaper, setShowPaper] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);

  useEffect(() => {
    if (assessment.status !== "running") return undefined;
    const interval = window.setInterval(() => dispatch(tick()), 1000);
    return () => window.clearInterval(interval);
  }, [assessment.status, dispatch]);

  useEffect(() => {
    if (assessment.status === "running" && assessment.remainingSeconds === 0) {
      dispatch(submitAssessment());
    }
  }, [assessment.remainingSeconds, assessment.status, dispatch]);

  useEffect(() => {
    const handleFullscreen = () =>
      setFullscreenGranted(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handleFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreen);
  }, []);

  useEffect(
    () => () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
    },
    [cameraStream],
  );

  async function requestCamera() {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      setCameraStream(stream);
      setCameraGranted(true);
    } catch {
      setCameraError(
        "Camera permission was denied or no camera is available. Check browser site permissions and retry.",
      );
    }
  }

  async function requestFullscreen() {
    try {
      await document.documentElement.requestFullscreen();
      setFullscreenGranted(Boolean(document.fullscreenElement));
    } catch {
      setCameraError(
        "Fullscreen could not be enabled. Please try again using a supported browser.",
      );
    }
  }

  function submitLogin(event) {
    event.preventDefault();
    if (!candidateId.trim() || !password.trim()) return;
    dispatch(loginCandidate(candidateId.trim()));
  }

  function submitTest() {
    setShowSubmit(false);
    dispatch(submitAssessment());
  }

  const timerWarning = assessment.remainingSeconds <= 5 * 60;
  const result = assessment.result;
  const questionCount = 15;
  const progress = useMemo(
    () => Object.keys(assessment.answers).length,
    [assessment.answers],
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="relative flex h-[72px] items-center justify-center border-b-4 border-slate-800 bg-white px-4 shadow-sm">
        <div className="text-center text-lg font-extrabold tracking-wide text-sky-900 sm:text-2xl">
          ONLINE ASSESSMENT PORTAL
          <span className="mt-0.5 block text-xs font-bold text-sky-700">
            Candidate Examination Interface
          </span>
        </div>
        {assessment.candidateId && (
          <span className="absolute right-4 hidden text-xs text-slate-500 sm:block">
            Candidate: {assessment.candidateId}
          </span>
        )}
      </header>

      {assessment.status === "login" && (
        <div className="grid min-h-[calc(100vh-72px)] place-items-center bg-gradient-to-br from-sky-50 to-slate-100 p-4">
          <form
            onSubmit={submitLogin}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 shadow-soft"
          >
            <h1 className="text-2xl font-bold text-sky-950">Candidate Login</h1>
            <p className="mb-6 mt-2 text-sm leading-6 text-slate-500">
              Enter your candidate ID and password to access the assessment.
            </p>
            <label className="mb-4 block text-sm font-bold">
              Candidate ID / Hall Ticket Number
              <input
                value={candidateId}
                onChange={(e) => setCandidateId(e.target.value)}
                required
                placeholder="Enter your ID"
                className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 font-normal outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </label>
            <label className="mb-5 block text-sm font-bold">
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 font-normal outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </label>
            <button className="h-11 w-full rounded-md bg-sky-700 font-bold text-white hover:bg-sky-800">
              Login to Assessment
            </button>
          </form>
        </div>
      )}

      {assessment.status === "permissions" && (
        <Modal
          title="Before you begin"
          footer={
            <button
              disabled={!cameraGranted || !fullscreenGranted}
              onClick={() => dispatch(startAssessment())}
              className="rounded-md bg-sky-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
            >
              Start Test
            </button>
          }
        >
          <p>
            This assessment requests camera access and fullscreen mode. Your
            browser will display permission prompts. You must confirm fullscreen
            yourself.
          </p>
          <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <div>
              <p className="font-bold text-slate-800">Camera access</p>
              <p className="text-xs text-slate-500">
                {cameraGranted ? "Permission granted" : "Not requested"}
              </p>
            </div>
            <button
              onClick={requestCamera}
              disabled={cameraGranted}
              className="rounded border border-slate-300 px-3 py-2 text-xs font-bold"
            >
              {cameraGranted ? "Granted" : "Allow camera"}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <div>
              <p className="font-bold text-slate-800">Fullscreen mode</p>
              <p className="text-xs text-slate-500">
                {fullscreenGranted ? "Fullscreen enabled" : "Not enabled"}
              </p>
            </div>
            <button
              onClick={requestFullscreen}
              disabled={fullscreenGranted}
              className="rounded border border-slate-300 px-3 py-2 text-xs font-bold"
            >
              {fullscreenGranted ? "Enabled" : "Enable fullscreen"}
            </button>
          </div>
          {cameraError && (
            <p className="mt-3 text-xs text-red-600">{cameraError}</p>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Camera and fullscreen requests require HTTPS or localhost in
            supported browsers.
          </p>
        </Modal>
      )}

      {assessment.status === "running" && (
        <>
          <div className="flex min-h-9 items-center justify-between gap-2 bg-neutral-800 px-4 py-2 text-xs text-white sm:text-sm">
            <span className="font-bold text-yellow-300">
              ONLINE MOCK TEST | TECHNICAL ASSESSMENT
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowInstructions(true)}
                className="inline-flex items-center gap-1 hover:text-sky-200"
              >
                <Info size={15} />
                Instructions
              </button>
              <button
                onClick={() => setShowPaper(true)}
                className="inline-flex items-center gap-1 hover:text-sky-200"
              >
                <FileText size={15} />
                Question Paper
              </button>
            </div>
          </div>
          <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-5">
            <span className="bg-sky-700 px-4 py-2.5 text-sm font-bold text-white">
              Technical Section
            </span>
            <div
              className={`flex items-center gap-2 text-sm font-extrabold sm:text-lg ${timerWarning ? "text-red-600" : "text-slate-900"}`}
            >
              <Clock3 size={19} />
              Time Left:{" "}
              <span className="tabular-nums">
                {formatTime(assessment.remainingSeconds)}
              </span>
              <button
                onClick={() => setShowCalculator((open) => !open)}
                className="ml-2 inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <CalculatorIcon size={16} />
                <span className="hidden sm:inline">Calculator</span>
              </button>
            </div>
          </div>
          <div className="flex justify-between border-b border-slate-200 bg-white px-3 py-2 text-xs sm:px-4">
            <b>Question Type: Multiple Choice</b>
            <span>
              Correct: +1 <span className="mx-1">|</span> Incorrect: −0.33{" "}
              <span className="ml-2 text-slate-400">
                Answered {progress}/{questionCount}
              </span>
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px]">
            <QuestionPanel onSubmit={() => setShowSubmit(true)} />
            <QuestionPalette />
          </div>
          {showCalculator && (
            <Calculator onClose={() => setShowCalculator(false)} />
          )}
          {showInstructions && (
            <Modal
              title="Test Instructions"
              footer={
                <button
                  onClick={() => setShowInstructions(false)}
                  className="rounded bg-sky-700 px-4 py-2 text-sm font-bold text-white"
                >
                  Close
                </button>
              }
            >
              <ul className="list-disc space-y-1 pl-5">
                <li>Select one option for each multiple-choice question.</li>
                <li>Use Mark for Review to revisit a question later.</li>
                <li>
                  Green indicates answered; purple indicates marked for review.
                </li>
                <li>Submit the test from the final question.</li>
                <li>The test auto-submits when the timer reaches zero.</li>
              </ul>
            </Modal>
          )}
          {showPaper && (
            <Modal
              title="Question Paper"
              footer={
                <button
                  onClick={() => setShowPaper(false)}
                  className="rounded bg-sky-700 px-4 py-2 text-sm font-bold text-white"
                >
                  Close
                </button>
              }
            >
              <ol className="max-h-80 list-decimal space-y-2 overflow-y-auto pl-5">
                {awaitlessQuestions().map((question) => (
                  <li key={question.id}>{question.text}</li>
                ))}
              </ol>
            </Modal>
          )}
          {showSubmit && (
            <Modal
              title="Submit your test?"
              footer={
                <>
                  <button
                    onClick={() => setShowSubmit(false)}
                    className="rounded border border-slate-300 px-4 py-2 text-sm font-bold"
                  >
                    Continue Test
                  </button>
                  <button
                    onClick={submitTest}
                    className="rounded bg-red-600 px-4 py-2 text-sm font-bold text-white"
                  >
                    Confirm Submit
                  </button>
                </>
              }
            >
              <p>
                You have answered {progress} of {questionCount} questions. Once
                submitted, you cannot change your answers.
              </p>
            </Modal>
          )}
        </>
      )}

      {assessment.status === "submitted" && (
        <div className="mx-auto mt-12 max-w-xl rounded-xl border border-slate-200 bg-white p-7 shadow-soft">
          <div className="mb-3 flex items-center gap-2 text-emerald-700">
            <ShieldCheck size={26} />
            <span className="font-bold">Assessment submitted</span>
          </div>
          <h1 className="text-2xl font-extrabold">Test summary</h1>
          <p className="mt-2 text-sm text-slate-500">
            Candidate: {assessment.candidateId}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Result
              label="Attempted"
              value={`${result.attempted}/${result.total}`}
            />
            <Result label="Correct" value={result.correct} />
            <Result label="Incorrect" value={result.incorrect} />
            <Result label="Demo score" value={result.score} />
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-400">
            Demo scoring: +1 for each correct answer and −0.33 for each
            incorrect answer. This result is not stored on a server.
          </p>
        </div>
      )}
    </div>
  );
}

function Result({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}

import { questions } from "./features/assessment/questions";
function awaitlessQuestions() {
  return questions;
}

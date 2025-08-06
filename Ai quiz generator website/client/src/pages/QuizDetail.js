import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getQuizById } from "../services/quizService";

function QuizDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showAnswerWarning, setShowAnswerWarning] = useState(false);

  const quizContainerRef = useRef(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setIsLoading(true);
        const response = await getQuizById(id);

        if (response.success) {
          setQuiz(response.data);
        } else {
          setError(response.error || "Failed to load quiz. Please try again.");
        }
      } catch (err) {
        setError("An unexpected error occurred. Please try again later.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  const handleAttemptQuiz = () => {
    navigate(`/quiz/attempt/${id}`);
  };

  const handleAnswerSelect = (answer) => {
    if (showExplanation) return;

    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: answer,
    });
  };

  const handleNextQuestion = () => {
    const isAnswered = selectedAnswers[currentQuestionIndex] !== undefined;

    if (!isAnswered) {
      setShowAnswerWarning(true);
      setTimeout(() => {
        setShowAnswerWarning(false);
      }, 3000);
      return;
    }

    setShowExplanation(false);
    setShowAnswerWarning(false);

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowResults(true);
    }
  };

  const calculateScore = () => {
    if (!quiz) return 0;

    let score = 0;
    quiz.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        score++;
      }
    });

    return score;
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setShowResults(false);
    setShowExplanation(false);
  };

  const renderQuestion = () => {
    if (!quiz || !quiz.questions || quiz.questions.length === 0) {
      return <div>No questions available.</div>;
    }

    const question = quiz.questions[currentQuestionIndex];

    return (
      <div className="bg-white rounded-lg shadow-sm p-6" ref={quizContainerRef}>
        <div className="mb-4 flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
            {quiz.difficulty}
          </span>
        </div>

        <h3 className="text-xl font-medium text-gray-900 mb-4">
          {question.question}
        </h3>

        <div className="space-y-3">
          {question.options.map((option, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                selectedAnswers[currentQuestionIndex] === option
                  ? "border-primary-500 bg-primary-50"
                  : "border-gray-200 hover:border-primary-300"
              }`}
              onClick={() => handleAnswerSelect(option)}
            >
              <div className="flex items-center">
                <div
                  className={`h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                    selectedAnswers[currentQuestionIndex] === option
                      ? "border-primary-500 bg-primary-500"
                      : "border-gray-300"
                  }`}
                >
                  {selectedAnswers[currentQuestionIndex] === option && (
                    <div className="h-2 w-2 rounded-full bg-white"></div>
                  )}
                </div>
                <span className="text-gray-900">{option}</span>
              </div>
            </div>
          ))}
        </div>

        {showAnswerWarning && (
          <div className="mt-4 p-2 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800">
            Please select an answer before proceeding.
          </div>
        )}

        {showExplanation && (
          <div className="mt-6 bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">Explanation:</h4>
            <p className="text-blue-900">{question.explanation}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleNextQuestion}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-medium"
          >
            {currentQuestionIndex === quiz.questions.length - 1
              ? "Submit Quiz"
              : "Next Question"}
          </button>
        </div>
      </div>
    );
  };

  const renderResults = () => {
    if (!quiz) return null;

    const score = calculateScore();
    const percentage = (score / quiz.questions.length) * 100;

    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-center mb-6">Quiz Results</h2>

        <div className="text-center mb-6">
          <div className="text-5xl font-bold text-primary-600">
            {score}/{quiz.questions.length}
          </div>
          <div className="text-lg text-gray-500 mt-2">
            Your Score: {Math.round(percentage)}%
          </div>
          <div className="mt-2">
            {percentage >= 70 ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                Passed
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                Needs Improvement
              </span>
            )}
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Question Summary:</h3>

          <div className="space-y-6">
            {quiz.questions.map((question, index) => {
              const userAnswer = selectedAnswers[index];
              const isCorrect = userAnswer === question.correctAnswer;

              return (
                <div key={index} className="border rounded-lg p-4">
                  <h4 className="font-medium text-lg mb-2">
                    {index + 1}. {question.question}
                  </h4>

                  <div className="flex items-center mb-2">
                    <span className="font-medium mr-2">Your answer:</span>
                    <span
                      className={`px-2 py-1 rounded ${
                        isCorrect
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {userAnswer || "Not answered"}
                    </span>
                  </div>

                  {!isCorrect && (
                    <div className="flex items-center mb-2">
                      <span className="font-medium mr-2">Correct answer:</span>
                      <span className="px-2 py-1 rounded bg-green-100 text-green-800">
                        {question.correctAnswer}
                      </span>
                    </div>
                  )}

                  <div className="mt-2 text-gray-700">
                    <span className="font-medium">Explanation:</span>{" "}
                    {question.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={resetQuiz}
            className="mr-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
          >
            Try Again
          </button>
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <p className="text-yellow-700">Quiz not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{quiz?.title}</h1>
        <p className="text-gray-500 mt-1">
          Topic: {quiz?.topic} | {quiz?.questionCount} questions
        </p>
      </div>

      {showResults ? renderResults() : renderQuestion()}

      {!showResults && (
        <div className="mt-6 flex justify-end">
          <Link
            to="/dashboard"
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Back to Dashboard
          </Link>
        </div>
      )}
    </div>
  );
}

export default QuizDetail;

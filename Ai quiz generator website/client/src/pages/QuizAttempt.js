import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuizForAttempt, submitQuizAnswers } from "../services/quizService";

function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [quizResults, setQuizResults] = useState(null);
  const [showAnswerWarning, setShowAnswerWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setIsLoading(true);
        const response = await getQuizForAttempt(id);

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

  // Start a new timer whenever the current question changes
  useEffect(() => {
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Reset time to 60 seconds for the new question
    setTimeRemaining(60);

    // Only start the timer if we're showing a question (not results)
    if (!showResults && quiz && quiz.questions) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prevTime) => {
          // If time is up, move to the next question
          if (prevTime <= 1) {
            // Clear this interval since we're about to move to the next question
            clearInterval(timerRef.current);

            // If no answer was selected, mark this question as unanswered
            if (selectedAnswers[currentQuestionIndex] === undefined) {
              console.log(
                "Time's up! Moving to next question without an answer."
              );
            }

            // Move to the next question or submit the quiz if this was the last one
            if (currentQuestionIndex < quiz.questions.length - 1) {
              setCurrentQuestionIndex((prevIndex) => prevIndex + 1);
            } else {
              handleSubmitQuiz();
            }

            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    // Clean up the timer when the component unmounts or when the question changes
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [currentQuestionIndex, showResults, quiz]);

  const handleAnswerSelect = (answer) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: answer,
    });
  };

  const handleNextQuestion = () => {
    const isAnswered = selectedAnswers[currentQuestionIndex] !== undefined;

    // If no answer is selected, show warning
    if (!isAnswered) {
      setShowAnswerWarning(true);
      // Hide warning after 3 seconds
      setTimeout(() => {
        setShowAnswerWarning(false);
      }, 3000);
      return;
    }

    setShowAnswerWarning(false); // Clear any existing warning

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handleSubmitQuiz = async () => {
    try {
      setIsLoading(true);

      // Clear the timer when submitting the quiz
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      // Convert selected answers object to array in the correct order
      const answers = [];
      for (let i = 0; i < quiz.questions.length; i++) {
        answers.push(selectedAnswers[i] || "");
      }

      const response = await submitQuizAnswers(id, answers);

      if (response.success) {
        setQuizResults(response.data);
        setShowResults(true);
      } else {
        setError(response.error || "Failed to submit quiz. Please try again.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again later.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setShowResults(false);
    setQuizResults(null);
    setTimeRemaining(60);
  };

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const renderQuestion = () => {
    if (!quiz || !quiz.questions || quiz.questions.length === 0) {
      return <div>No questions available.</div>;
    }

    const question = quiz.questions[currentQuestionIndex];

    // Determine timer color based on time remaining
    const timerColor =
      timeRemaining > 30
        ? "text-green-600"
        : timeRemaining > 10
        ? "text-yellow-600"
        : "text-red-600 animate-pulse";

    // Calculate progress percentage for the progress bar
    const progressPercentage = (timeRemaining / 60) * 100;

    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="mb-4 flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
            {quiz.difficulty}
          </span>
        </div>

        {/* Timer display */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-gray-700">
              Time Remaining:
            </span>
            <span className={`text-sm font-bold ${timerColor}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full ${
                timeRemaining > 30
                  ? "bg-green-600"
                  : timeRemaining > 10
                  ? "bg-yellow-500"
                  : "bg-red-600"
              }`}
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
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
    if (!quizResults) return null;

    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-5xl font-bold text-center mb-6  text-primary-600">
          Quiz Results
        </h2>

        <div className="text-center mb-6">
          <div className="text-5xl font-bold text-primary-600">
            {quizResults.score}/{quizResults.totalQuestions}
          </div>
          <div className="text-lg text-gray-500 mt-2">
            Your Score: {Math.round(quizResults.percentage)}%
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4  text-primary-600">
            Question Summary:
          </h3>

          <div className="space-y-6">
            {quizResults.results.map((result, index) => (
              <div key={index} className="border rounded-lg p-4 bg-primary-800">
                <h4 className="font-medium text-lg mb-2">
                  {index + 1}. {result.question}
                </h4>

                <div className="flex items-center mb-2">
                  <span className="font-medium mr-2">Your answer:</span>
                  <span
                    className={`px-2 py-1 rounded ${
                      result.isCorrect
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {result.userAnswer}
                  </span>
                </div>

                {!result.isCorrect && (
                  <div className="flex items-center mb-2">
                    <span className="font-medium mr-2">Correct answer:</span>
                    <span className="px-2 py-1 rounded bg-green-100 text-green-800">
                      {result.correctAnswer}
                    </span>
                  </div>
                )}

                <div className="mt-2 text-white  text-b">
                  <span className="font-medium">Explanation:</span>{" "}
                  {result.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={resetQuiz}
            className="mr-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
          >
            Try Again
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Return to Dashboard
          </button>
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{quiz?.title}</h1>
        <p className="text-gray-500 mt-1">Topic: {quiz?.topic}</p>
      </div>

      {showResults ? renderResults() : renderQuestion()}
    </div>
  );
}

export default QuizAttempt;

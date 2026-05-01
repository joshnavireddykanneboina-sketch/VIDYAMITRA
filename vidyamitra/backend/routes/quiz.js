const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');

const QUESTION_BANK = {
  JavaScript: {
    Easy: [
      { q: 'What is the correct syntax for a for loop?', options: ['for (i=0; i<10; i++)', 'for (i=0; i<10; i++)', 'loop (i=0; i<10)', 'for i in range(10)'], correct: 0, explanation: 'JavaScript for loop: for (initialization; condition; increment).' },
      { q: 'Which method adds an item to the end of an array?', options: ['append()', 'push()', 'add()', 'insert()'], correct: 1, explanation: 'push() adds elements to the end of an array.' },
      { q: 'How do you declare a variable in JavaScript?', options: ['variable x', 'var, let, const', 'dim x', 'int x'], correct: 1, explanation: 'JavaScript has three keywords for declaring variables: var, let, and const.' },
      { q: 'How do you create an object in JavaScript?', options: ['{}', 'Object()', 'new Object()', 'All are correct'], correct: 3, explanation: 'All three methods create objects: {}, Object(), and new Object().' },
      { q: 'What is undefined in JavaScript?', options: ['Syntax error', 'Variable declared but not assigned', 'Keyword', 'Type of null'], correct: 1, explanation: 'undefined is the value of variables declared but not initialized.' },
      { q: 'What does === mean in JavaScript?', options: ['Assignment', 'Loose equality', 'Strict equality', 'Not equal'], correct: 2, explanation: '=== checks both value and type.' },
      { q: 'Which is NOT a JavaScript data type?', options: ['String', 'Boolean', 'Integer', 'Object'], correct: 2, explanation: 'JavaScript has Number, not Integer as a type.' },
    ],
    Medium: [
      { q: 'What is a closure in JavaScript?', options: ['A function that returns another function', 'A function with access to its outer scope', 'A loop construct', 'An object method'], correct: 1, explanation: 'Closures give functions access to outer function scope even after outer function returns.' },
      { q: 'What does Promise.all() do?', options: ['Runs promises sequentially', 'Runs all promises in parallel', 'Cancels promises', 'Creates a new promise'], correct: 1, explanation: 'Promise.all() runs multiple promises in parallel and waits for all to resolve.' },
      { q: 'What is event delegation?', options: ['Assigning events to parent elements', 'Removing event listeners', 'Creating custom events', 'Delegating to web workers'], correct: 0, explanation: 'Event delegation attaches a listener to a parent element instead of multiple children.' },
      { q: 'What is the difference between null and undefined?', options: ['No difference', 'null is assigned, undefined is default', 'undefined is assigned, null is default', 'null is a function'], correct: 1, explanation: 'null is intentionally assigned; undefined means a variable was declared but not assigned.' },
      { q: 'What is hoisting?', options: ['Moving declarations to top of scope', 'Moving code to bottom', 'A CSS property', 'An array method'], correct: 0, explanation: 'Hoisting moves declarations (not initializations) to the top of their scope.' },
    ],
    Hard: [
      { q: 'What is the output of typeof null?', options: ['"null"', '"undefined"', '"object"', '"boolean"'], correct: 2, explanation: 'typeof null returns "object" — a historical JavaScript bug.' },
      { q: 'What is the prototype chain?', options: ['A series of linked objects for inheritance', 'An array of functions', 'A CSS selector', 'A module system'], correct: 0, explanation: 'The prototype chain allows objects to inherit properties from other objects.' },
      { q: 'What does the Symbol type do?', options: ['Creates unique identifiers', 'Creates strings', 'Creates numbers', 'Creates booleans'], correct: 0, explanation: 'Symbol creates unique, immutable identifiers.' },
    ]
  },
  Python: {
    Easy: [
      { q: 'What keyword is used to define a function in Python?', options: ['function', 'def', 'func', 'define'], correct: 1, explanation: 'Python uses the "def" keyword to define functions.' },
      { q: 'What is the output of print(type([]))?', options: ['<class "array">', '<class "list">', '<class "tuple">', '<class "set">'], correct: 1, explanation: '[] creates a list in Python.' },
      { q: 'How do you comment in Python?', options: ['//', '#', '/*', '--'], correct: 1, explanation: 'Python uses # for single-line comments.' },
      { q: 'Which is used for string formatting in Python?', options: ['f-strings', 'printf', 'console.log', 'echo'], correct: 0, explanation: 'f-strings (f"...") are the modern Python string formatting method.' },
      { q: 'What is a list comprehension?', options: ['A compact way to create lists', 'A type of loop', 'A dictionary method', 'A file operation'], correct: 0, explanation: 'List comprehensions provide a concise way to create lists.' },
    ],
    Medium: [
      { q: 'What is a decorator in Python?', options: ['A function that wraps another function', 'A CSS feature', 'A data type', 'A class method'], correct: 0, explanation: 'Decorators are functions that modify the behavior of other functions.' },
      { q: 'What does *args mean in Python?', options: ['Optional keyword arguments', 'Variable positional arguments', 'Pointer arguments', 'Array arguments'], correct: 1, explanation: '*args allows passing a variable number of positional arguments.' },
      { q: 'What is a generator?', options: ['A function that yields values lazily', 'A random number creator', 'A class constructor', 'A file creator'], correct: 0, explanation: 'Generators use yield to produce values one at a time, saving memory.' },
    ],
    Hard: [
      { q: 'What is the GIL in Python?', options: ['Global Interpreter Lock', 'General Input Library', 'Generic Interface Layer', 'Global Integer Limit'], correct: 0, explanation: 'The GIL prevents multiple threads from executing Python bytecode simultaneously.' },
      { q: 'What is metaclass in Python?', options: ['A class that creates classes', 'A parent class', 'A static class', 'A template class'], correct: 0, explanation: 'Metaclasses define how classes are created and behave.' },
    ]
  },
  React: {
    Easy: [
      { q: 'What hook is used to manage state in React?', options: ['useEffect', 'useState', 'useContext', 'useReducer'], correct: 1, explanation: 'useState is the primary hook for managing component state.' },
      { q: 'What is JSX?', options: ['JavaScript XML syntax extension', 'A database', 'A CSS framework', 'A testing tool'], correct: 0, explanation: 'JSX is a syntax extension that lets you write HTML-like code in JavaScript.' },
      { q: 'What is a prop in React?', options: ['State variable', 'Property passed to a component', 'A hook', 'A lifecycle method'], correct: 1, explanation: 'Props are properties passed from parent to child components.' },
      { q: 'What does useEffect hook do?', options: ['Manages state', 'Handles side effects', 'Creates context', 'Manages refs'], correct: 1, explanation: 'useEffect handles side effects like API calls and subscriptions.' },
      { q: 'What is the virtual DOM?', options: ['A copy of the real DOM in memory', 'A CSS property', 'A database', 'A server'], correct: 0, explanation: 'The virtual DOM is a lightweight copy of the real DOM React uses for performance.' },
    ],
    Medium: [
      { q: 'What is React Context used for?', options: ['Global state management without prop drilling', 'Styling components', 'Routing', 'API calls'], correct: 0, explanation: 'Context provides a way to pass data through the component tree without prop drilling.' },
      { q: 'What is a custom hook?', options: ['A reusable function that uses built-in hooks', 'A lifecycle method', 'A class component method', 'An event handler'], correct: 0, explanation: 'Custom hooks extract reusable logic that uses React hooks.' },
    ],
    Hard: [
      { q: 'What is React.memo?', options: ['A hook for memoization', 'A HOC that memoizes component renders', 'A caching mechanism for API calls', 'A state management tool'], correct: 1, explanation: 'React.memo is a HOC that prevents unnecessary re-renders when props haven\'t changed.' },
      { q: 'What is the reconciliation algorithm?', options: ['How React updates the DOM efficiently', 'A sorting algorithm', 'An API pattern', 'A routing algorithm'], correct: 0, explanation: 'React\'s reconciliation algorithm determines the minimum changes needed to update the DOM.' },
    ]
  },
  SQL: {
    Easy: [
      { q: 'What does SELECT * FROM table do?', options: ['Deletes all rows', 'Retrieves all columns from a table', 'Updates a table', 'Creates a table'], correct: 1, explanation: 'SELECT * retrieves all columns from the specified table.' },
      { q: 'Which clause filters rows in SQL?', options: ['ORDER BY', 'GROUP BY', 'WHERE', 'HAVING'], correct: 2, explanation: 'WHERE filters individual rows before grouping.' },
      { q: 'What is a PRIMARY KEY?', options: ['Unique identifier for each row', 'A foreign reference', 'An index type', 'A constraint name'], correct: 0, explanation: 'PRIMARY KEY uniquely identifies each row in a table.' },
    ],
    Medium: [
      { q: 'What is a JOIN in SQL?', options: ['Combines rows from two or more tables', 'Deletes duplicate rows', 'Creates a new table', 'An aggregate function'], correct: 0, explanation: 'JOINs combine rows from two or more tables based on a related column.' },
      { q: 'What is a subquery?', options: ['A query nested inside another query', 'A stored procedure', 'A view', 'A trigger'], correct: 0, explanation: 'A subquery is a query embedded within another query.' },
    ],
    Hard: [
      { q: 'What is database normalization?', options: ['Organizing data to reduce redundancy', 'Encrypting data', 'Indexing data', 'Backing up data'], correct: 0, explanation: 'Normalization organizes data to minimize redundancy and improve integrity.' },
    ]
  },
  'Machine Learning': {
    Easy: [
      { q: 'What is supervised learning?', options: ['Learning with labeled data', 'Learning without labels', 'Reinforcement learning', 'Transfer learning'], correct: 0, explanation: 'Supervised learning uses labeled data to train models.' },
      { q: 'What is overfitting?', options: ['Model performs well on training but poorly on new data', 'Model is too simple', 'A type of neural network', 'A data preprocessing step'], correct: 0, explanation: 'Overfitting occurs when a model memorizes training data but fails to generalize.' },
      { q: 'What is a neural network?', options: ['A set of algorithms inspired by the human brain', 'A database architecture', 'A programming language', 'A type of SQL query'], correct: 0, explanation: 'Neural networks are ML models inspired by biological neural networks.' },
    ],
    Medium: [
      { q: 'What is gradient descent?', options: ['An optimization algorithm that minimizes loss', 'A data visualization technique', 'A preprocessing method', 'A type of regularization'], correct: 0, explanation: 'Gradient descent iteratively adjusts parameters to minimize the loss function.' },
    ],
    Hard: [
      { q: 'What is the vanishing gradient problem?', options: ['Gradients become too small to update early layers', 'Memory overflow', 'Overfitting in deep networks', 'Data imbalance issue'], correct: 0, explanation: 'Vanishing gradients occur when gradients shrink exponentially through layers, slowing learning.' },
    ]
  }
};

// @POST /api/quiz/generate
router.post('/generate', protect, async (req, res) => {
  try {
    const { topic, difficulty, count } = req.body;
    const bank = QUESTION_BANK[topic]?.[difficulty];
    if (!bank) {
      // Generate generic questions if topic not in bank
      const generic = Array.from({ length: Math.min(count, 5) }, (_, i) => ({
        id: i,
        question: `Question ${i + 1} about ${topic} (${difficulty} level)`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct: 0,
        explanation: `This is a ${difficulty} question about ${topic}.`
      }));
      return res.json({ success: true, questions: generic });
    }
    const shuffled = [...bank].sort(() => Math.random() - 0.5);
    const questions = shuffled.slice(0, Math.min(count, bank.length)).map((q, i) => ({
      id: i,
      question: q.q,
      options: q.options,
      correct: q.correct,
      explanation: q.explanation
    }));
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/quiz/submit
router.post('/submit', protect, async (req, res) => {
  try {
    const { topic, difficulty, questions, userAnswers, timeTaken } = req.body;
    let correct = 0;
    const results = questions.map((q, i) => {
      const isCorrect = userAnswers[i] === q.correct;
      if (isCorrect) correct++;
      return { question: q.question, userAnswer: q.options[userAnswers[i]] || 'Not answered', correctAnswer: q.options[q.correct], isCorrect, explanation: q.explanation };
    });
    const score = Math.round((correct / questions.length) * 100);
    const quizResult = await QuizResult.create({
      userId: req.user._id, topic, difficulty, totalQuestions: questions.length, correctAnswers: correct, score, questions, userAnswers, timeTaken
    });
    await User.findByIdAndUpdate(req.user._id, { $inc: { skillsAssessed: 1 } });
    res.json({ success: true, score, correct, total: questions.length, results, quizId: quizResult._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/quiz/history
router.get('/history', protect, async (req, res) => {
  try {
    const history = await QuizResult.find({ userId: req.user._id }).sort({ completedAt: -1 }).limit(20);
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

import React, { useEffect, useState } from 'react'
import "prismjs/themes/prism-tomorrow.css";
import * as Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import _Editor from 'react-simple-code-editor';

// ✅ Yeh Vite ke saath CJS/ESM mismatch fix karta hai
const Editor = (_Editor as any).default || _Editor;

const defaultCode = `function greet(name) {
  return "Hello, " + name + "!";
}`;

// Comprehensive autocomplete suggestions
const autocompleteSuggestions = [
  // Keywords
  'function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'do',
  'switch', 'case', 'default', 'break', 'continue', 'return', 'try',
  'catch', 'finally', 'throw', 'new', 'this', 'super', 'class', 'extends',
  'import', 'export', 'from', 'as', 'default', 'async', 'await', 'yield',
  'static', 'get', 'set', 'in', 'of', 'typeof', 'instanceof', 'void',
  'delete', 'with', 'debugger', 'enum', 'implements', 'interface', 'package',
  'private', 'protected', 'public', 'abstract', 'boolean', 'byte', 'char',
  'double', 'final', 'float', 'goto', 'int', 'long', 'native', 'short',
  'synchronized', 'throws', 'transient', 'volatile',

  // Values
  'true', 'false', 'null', 'undefined', 'NaN', 'Infinity',

  // Built-in objects
  'Object', 'Function', 'Boolean', 'Symbol', 'Error', 'EvalError',
  'InternalError', 'RangeError', 'ReferenceError', 'SyntaxError',
  'TypeError', 'URIError', 'Number', 'Math', 'Date', 'String', 'RegExp',
  'Array', 'Int8Array', 'Uint8Array', 'Uint8ClampedArray', 'Int16Array',
  'Uint16Array', 'Int32Array', 'Uint32Array', 'Float32Array', 'Float64Array',
  'Map', 'Set', 'WeakMap', 'WeakSet', 'ArrayBuffer', 'DataView', 'JSON',
  'Promise', 'Generator', 'GeneratorFunction', 'AsyncFunction', 'Reflect',
  'Proxy',

  // Console methods
  'console', 'log', 'info', 'warn', 'error', 'debug', 'table', 'trace',
  'dir', 'dirxml', 'assert', 'count', 'countReset', 'group', 'groupCollapsed',
  'groupEnd', 'time', 'timeLog', 'timeEnd', 'timeStamp', 'profile', 'profileEnd',
  'clear', 'markTimeline', 'timeline', 'timelineEnd',

  // DOM APIs
  'document', 'window', 'navigator', 'location', 'history', 'screen',
  'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest', 'WebSocket',
  'addEventListener', 'removeEventListener', 'dispatchEvent', 'getElementById',
  'getElementsByClassName', 'getElementsByTagName', 'querySelector',
  'querySelectorAll', 'createElement', 'createTextNode', 'appendChild',
  'removeChild', 'replaceChild', 'insertBefore', 'cloneNode', 'contains'
];

interface CodeReviewProps {
  setReviewResponse: (response: string | null) => void;
  setIsLoading: (loading: boolean) => void;
}

const CodeReview = ({ setReviewResponse, setIsLoading }: CodeReviewProps) => {
  const [code, setCode] = useState(defaultCode);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [selectedSuggestion, setSelectedSuggestion] = useState(0);

  const handleReviewClick = async () => {
    setIsLoading(true);
    setReviewResponse(null);

    try {
      // Use relative URL - works in both development and production
      const apiUrl = import.meta.env.DEV
        ? 'http://localhost:4000/ai/get-response'
        : '/api/ai/get-response';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: code }),
      });

      const data = await response.json();

      if (data.success) {
        setReviewResponse(data.data);
      } else {
        setReviewResponse('Error: Failed to get review');
      }
    } catch (error) {
      setReviewResponse('Error: Network error - please try again');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    Prism.highlightAll();
  }, []);

  // Initialize cursor position
  useEffect(() => {
    const textarea = document.querySelector('.npm__react-simple-code-editor__textarea');
    if (textarea) {
      setCursorPosition((textarea as HTMLTextAreaElement).selectionStart || 0);
    }
  }, []);

  // Get the word at the current cursor position
  const getWordAtCursorPosition = (text: string, position: number) => {
    const beforeCursor = text.substring(0, position);
    const wordStart = beforeCursor.search(/\w+$/);
    if (wordStart === -1) return '';

    const wordEnd = beforeCursor.length;
    return beforeCursor.substring(wordStart, wordEnd);
  };

  // Handle key events for autocomplete
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions) {
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (suggestions.length > 0) {
          insertSuggestion(suggestions[selectedSuggestion]);
        }
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
        setSelectedSuggestion(0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestion(prev =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestion(prev =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
      }
    }
  };

  // Insert selected suggestion
  const insertSuggestion = (suggestion: string) => {
    const word = getWordAtCursorPosition(code, cursorPosition);
    const beforeWord = code.substring(0, cursorPosition - word.length);
    const afterCursor = code.substring(cursorPosition);

    const newCode = beforeWord + suggestion + afterCursor;
    setCode(newCode);
    setShowSuggestions(false);
    setSelectedSuggestion(0);

    // Set cursor position after the inserted word
    setTimeout(() => {
      const newCursorPosition = beforeWord.length + suggestion.length;
      setCursorPosition(newCursorPosition);
    }, 0);
  };

  // Custom editor component to handle cursor position
  const handleEditorChange = (newCode: string) => {
    setCode(newCode);

    // Get current cursor position
    const textarea = document.querySelector('.npm__react-simple-code-editor__textarea');
    if (textarea) {
      setCursorPosition((textarea as HTMLTextAreaElement).selectionStart || 0);
    }
  };

  // Show suggestions when user types
  useEffect(() => {
    if (code && cursorPosition >= 0) {
      const word = getWordAtCursorPosition(code, cursorPosition);

      if (word.length > 0) {
        const filteredSuggestions = autocompleteSuggestions.filter(suggestion =>
          suggestion.toLowerCase().startsWith(word.toLowerCase())
        );

        if (filteredSuggestions.length > 0) {
          setSuggestions(filteredSuggestions);
          setShowSuggestions(true);
          setSelectedSuggestion(0);
        } else {
          setShowSuggestions(false);
        }
      } else {
        setShowSuggestions(false);
      }
    }
  }, [code, cursorPosition]);

  return (
    <div className='h-screen w-1/2 flex flex-col p-4 bg-gray-900 text-white border-r border-gray-700 relative overflow-hidden'>
       <div className="flex-1 flex flex-col min-h-0">
          <label className="text-sm font-medium mb-2 text-gray-400">Enter your code below:</label>
          <div className="relative flex-1 min-h-0 overflow-hidden">
            <div className="h-full overflow-y-auto rounded-lg border border-gray-700">
              <Editor
                value={code}
                onValueChange={handleEditorChange}
                onKeyDown={handleKeyDown}
                // @ts-ignore - highlight expects a function that returns string
                highlight={code => Prism.highlight(code, Prism.languages.javascript, 'javascript')}
                padding={16}
                style={{
                  fontFamily: 'monospace',
                  fontSize: 14,
                  backgroundColor: '#1f2937',
                  color: '#4ade80',
                  minHeight: '100%',
                }}
              />
            </div>
            {showSuggestions && (
              <div className="absolute bottom-0 left-0 w-full max-h-40 overflow-y-auto bg-gray-800 border border-gray-600 rounded-md shadow-lg z-10">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className={`px-4 py-2 cursor-pointer ${
                      index === selectedSuggestion
                        ? 'bg-blue-600'
                        : 'hover:bg-gray-700'
                    }`}
                    onClick={() => insertSuggestion(suggestion)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>
       </div>
       <div className="mt-4 flex justify-end">
          <button
            onClick={handleReviewClick}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors duration-200"
          >
            Review
          </button>
       </div>
    </div>
  )
};

export default CodeReview;
import React from 'react'

interface CorrectReviewCodeProps {
  reviewResponse: string | null;
  isLoading: boolean;
}

const CorrectReviewCode = ({ reviewResponse, isLoading }: CorrectReviewCodeProps) => {

  const renderMarkdown = (text: string) => {
    // Simple markdown-like rendering
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeContent = '';
    let codeKey = 0;

    lines.forEach((line, index) => {
      // Code block handling
      if (line.startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeContent = '';
        } else {
          // End of code block - render it
          elements.push(
            <pre key={`code-${codeKey++}`} className="bg-gray-800 p-4 rounded-lg overflow-x-auto my-3 border border-gray-700">
              <code className="text-green-400 font-mono text-sm">{codeContent.trim()}</code>
            </pre>
          );
          inCodeBlock = false;
        }
        return;
      }

      if (inCodeBlock) {
        codeContent += line + '\n';
        return;
      }

      // Headers
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={index} className="text-lg font-bold text-blue-400 mt-4 mb-2 border-b border-gray-700 pb-1">
            {line.replace('### ', '')}
          </h3>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={index} className="text-xl font-bold text-purple-400 mt-5 mb-2">
            {line.replace('## ', '')}
          </h2>
        );
      }
      // Bold text
      else if (line.includes('**')) {
        const parts = line.split('**');
        const boldElements: React.ReactNode[] = [];
        parts.forEach((part, partIndex) => {
          if (partIndex % 2 === 1) {
            boldElements.push(
              <strong key={partIndex} className="text-yellow-400 font-semibold">
                {part}
              </strong>
            );
          } else {
            boldElements.push(part);
          }
        });
        elements.push(
          <p key={index} className="text-gray-300 mb-2 leading-relaxed">
            {boldElements}
          </p>
        );
      }
      // List items
      else if (line.startsWith('- ') || line.startsWith('* ')) {
        elements.push(
          <li key={index} className="text-gray-300 ml-4 mb-1 flex items-start">
            <span className="text-blue-400 mr-2">•</span>
            <span>{line.replace(/^[*-] /, '')}</span>
          </li>
        );
      }
      // Empty lines
      else if (line.trim() === '') {
        elements.push(<div key={index} className="h-2" />);
      }
      // Regular text
      else {
        elements.push(
          <p key={index} className="text-gray-300 mb-2 leading-relaxed">
            {line}
          </p>
        );
      }
    });

    return elements;
  };

  if (isLoading) {
    return (
      <div className='h-screen w-1/2 bg-gray-900 flex items-center justify-center border-l border-gray-700'>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-400 text-lg">Analyzing your code...</p>
          <p className="text-gray-500 text-sm mt-2">AI is reviewing your code</p>
        </div>
      </div>
    );
  }

  if (!reviewResponse) {
    return (
      <div className='h-screen w-1/2 bg-gray-900 flex items-center justify-center border-l border-gray-700'>
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>
          <div className="text-gray-400 text-lg font-medium">Ready for Code Review</div>
          <div className="text-gray-500 text-sm mt-2">Enter your code and click Review</div>
        </div>
      </div>
    );
  }

  return (
    <div className='h-screen w-1/2 bg-gray-900 flex flex-col border-l border-gray-700 overflow-hidden'>
      {/* Header */}
      <div className="p-4 border-b border-gray-700 bg-gray-800">
        <h2 className="text-xl font-bold text-green-400 flex items-center">
          <span className="mr-2">✓</span>
          Code Review Results
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="prose max-w-none">
          {renderMarkdown(reviewResponse)}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-700 bg-gray-800 text-center">
        <p className="text-gray-500 text-xs">Powered by Groq AI</p>
      </div>
    </div>
  );
};

export default CorrectReviewCode;
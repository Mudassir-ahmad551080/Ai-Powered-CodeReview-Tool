import { useState } from 'react'
import CodeReview from './components/CodeReview'
import CorrectReviewCode from './components/CorrectReviewCode'

const App = () => {
  const [reviewResponse, setReviewResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className='h-screen flex'>
       <CodeReview
         setReviewResponse={setReviewResponse}
         setIsLoading={setIsLoading}
       />
       <CorrectReviewCode
         reviewResponse={reviewResponse}
         isLoading={isLoading}
       />
    </div>
  )
}

export default App;
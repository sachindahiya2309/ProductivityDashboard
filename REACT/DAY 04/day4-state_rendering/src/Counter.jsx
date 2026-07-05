import React, {useState} from 'react'

const Counter = () => {
    console.log("Counter is rendering...");
    let [count, setCount] = useState(0);
  
  return (
    <div>
      <h1>Count is {count} </h1>
      <button 
        onClick={() => {
        setCount(count +1);
        setCount(count +1);
        setCount(count +1);
      }}
      >
        Increment</button>
    </div>
  );
};

export default Counter

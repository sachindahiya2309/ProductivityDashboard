import React, {useState} from 'react';

const App = () => {

  const[count, setUser] = useState(0);
  const[user, setUser] = useState ({
    name: "Raman",
  })
  return (
    <div>
      <h1>Count is - {count}</h1>
      <h1>name is - name{user.name}</h1>
    </div>
  )
}

export default App

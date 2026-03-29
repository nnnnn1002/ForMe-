import React, { useState } from 'react';
import Login from './Login';
import DiaryMain from './DiaryMain';

function App() {
  // 처음엔 이름이 없으므로 null
  const [userName, setUserName] = useState(null);

  return (
    <div className="App">
      {userName ? (
        // 로그인 성공 시 이름 정보를 넘겨줍니다.
        <DiaryMain userName={userName} onLogout={() => setUserName(null)} />
      ) : (
        // 로그인 시 이름을 설정하도록 합니다.
        <Login onLogin={setUserName} />
      )}
    </div>
  );
}

export default App;
import React, { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
  const [userName, setUserName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userName.trim()) {
      // 입력받은 이름을 전달합니다.
      onLogin(userName);
    } else {
      alert('이름을 입력해주세요!');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Secret Diary</h1>
        <p>당신의 이름을 알려주세요.</p>
        <form onSubmit={handleSubmit}>
          <input 
            type="text" 
            placeholder="이름 입력" 
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
          <button type="submit" className="login-button">
            일기장 입장하기
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
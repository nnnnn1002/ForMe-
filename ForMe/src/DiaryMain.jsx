import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './DiaryMain.css';

const DiaryMain = ({ userName, onLogout }) => {
  const [date, setDate] = useState(new Date());
  const [step, setStep] = useState(0); 
  
  const [petExp, setPetExp] = useState(() => {
    return Number(localStorage.getItem('petExp')) || 0;
  });

  const [diaryData, setDiaryData] = useState({
    weather: '', emotion: '', questions: ['', '', ''],
    image: null, timeLine: '', summary: '', tags: []
  });

  const [savedDiaries, setSavedDiaries] = useState(() => {
    const saved = localStorage.getItem('myDiaries');
    return saved ? JSON.parse(saved) : {};
  });

  const dateKey = date.toLocaleDateString();

  useEffect(() => {
    if (savedDiaries[dateKey]) {
      setDiaryData(savedDiaries[dateKey]);
    } else {
      setDiaryData({
        weather: '', emotion: '', questions: ['', '', ''],
        image: null, timeLine: '', summary: '', tags: []
      });
    }
  }, [date, savedDiaries, dateKey]);

  const handleSaveAll = () => {
    const isFirstTime = !savedDiaries[dateKey];
    const newDiaries = { ...savedDiaries, [dateKey]: diaryData };
    
    setSavedDiaries(newDiaries);
    localStorage.setItem('myDiaries', JSON.stringify(newDiaries));

    if (isFirstTime) {
      const newExp = petExp + 20;
      setPetExp(newExp);
      localStorage.setItem('petExp', newExp);
      alert('일기 작성 완료! 경험치 +20을 획득했습니다! ✨');
    } else {
      alert('일기가 수정되었습니다!');
    }
    
    setStep(0);
  };

  const getPetInfo = () => {
    const level = Math.floor(petExp / 100);
    const currentExp = petExp % 100;
    let stage = "🐣";
    if (level === 1) stage = "🐥";
    if (level >= 2) stage = "🐓";
    return { level, currentExp, stage };
  };

  const { level, currentExp, stage } = getPetInfo();
  const weatherIcons = ['☀️', '☁️', '☔', '❄️', '⚡'];
  const emotionIcons = ['😊', '🥰', '😭', '😡', '😴', '🤔'];

  return (
    <div className="main-container">
      {step === 0 ? (
        <>
          <div className="header">
            <div className="header-side-box"></div>
            <h2>{userName}님의 일기장</h2>
            <div className="header-side-box">
              <button className="logout-btn" onClick={onLogout}>로그아웃</button>
            </div>
          </div>

          <div className="pet-container">
            <div className="pet-visual">{stage}</div>
            <div className="pet-info">
              <span>Lv.{level}</span>
              <div className="exp-bar-container">
                <div className="exp-bar-fill" style={{ width: `${currentExp}%` }}></div>
              </div>
              <span>{currentExp}/100</span>
            </div>
          </div>
          
          <div className="calendar-box">
            <Calendar onChange={setDate} value={date} 
              formatDay={(locale, date) => date.toLocaleString('en', { day: 'numeric' })} />
          </div>

          <div className="info-box">
            <h3>{dateKey}</h3>
            {savedDiaries[dateKey] ? (
              <div className="saved-preview">
                <div className="emoji-display"><span>{diaryData.weather}</span> <span>{diaryData.emotion}</span></div>
                <p className="preview">"{diaryData.summary || "기록된 요약이 없습니다."}"</p>
                <button className="write-button" onClick={() => setStep(1)}>일기 수정하기</button>
              </div>
            ) : (
              <button className="write-button" onClick={() => setStep(1)}>오늘의 일기 쓰기</button>
            )}
          </div>
        </>
      ) : (
        <div className="step-container">
          <div className="step-header">
            <span>{step} / 6 단계</span>
            <button className="close-btn" onClick={() => setStep(0)}>X</button>
          </div>

          {step === 1 && (
            <div className="step-content">
              <h3>오늘의 날씨</h3>
              <div className="emoji-group">
                {weatherIcons.map(icon => (
                  <button key={icon} className={`emoji-btn ${diaryData.weather === icon ? 'active' : ''}`}
                    onClick={() => setDiaryData({...diaryData, weather: icon})}>{icon}</button>
                ))}
              </div>
              <h3>오늘의 감정</h3>
              <div className="emoji-group">
                {emotionIcons.map(icon => (
                  <button key={icon} className={`emoji-btn ${diaryData.emotion === icon ? 'active' : ''}`}
                    onClick={() => setDiaryData({...diaryData, emotion: icon})}>{icon}</button>
                ))}
              </div>
              <div className="nav-btns">
                <button onClick={() => setStep(2)} disabled={!diaryData.weather || !diaryData.emotion}>다음</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-content">
              <h3>오늘의 질문</h3>
              <p>1. 오늘 가장 나를 웃게 만든 것은?</p>
              <textarea value={diaryData.questions[0]} onChange={(e)=> {
                let q = [...diaryData.questions]; q[0] = e.target.value;
                setDiaryData({...diaryData, questions: q});
              }} />
              <div className="nav-btns">
                <button onClick={() => setStep(1)}>이전</button>
                <button onClick={() => setStep(3)}>다음</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-content">
              <h3>오늘의 사진</h3>
              <input type="file" accept="image/*" />
              <div className="nav-btns">
                <button onClick={() => setStep(2)}>이전</button>
                <button onClick={() => setStep(4)}>다음</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="step-content">
              <h3>시간 흐름에 따른 기록</h3>
              <textarea placeholder="아침, 점심, 저녁에 어떤 일이 있었나요?" 
                value={diaryData.timeLine} onChange={(e)=>setDiaryData({...diaryData, timeLine: e.target.value})} />
              <div className="nav-btns">
                <button onClick={() => setStep(3)}>이전</button>
                <button onClick={() => setStep(5)}>다음</button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="step-content">
              <h3>오늘을 한 줄로 요약한다면?</h3>
              <input type="text" placeholder="요약형 기록" 
                value={diaryData.summary} onChange={(e)=>setDiaryData({...diaryData, summary: e.target.value})} />
              <div className="nav-btns">
                <button onClick={() => setStep(4)}>이전</button>
                <button onClick={() => setStep(6)}>다음</button>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="step-content">
              <h3>키워드 태그</h3>
              <input type="text" value={diaryData.tags.join(' ')} placeholder="#공부 #운동" 
                onChange={(e)=>setDiaryData({...diaryData, tags: e.target.value.split(' ')})} />
              <div className="nav-btns">
                <button onClick={() => setStep(5)}>이전</button>
                <button className="finish-btn" onClick={handleSaveAll}>저장 및 완성</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DiaryMain;
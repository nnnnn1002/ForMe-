import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './DiaryMain.css';
import { questionDB } from './questions'; // 질문 DB 임포트 필수!

const DiaryMain = ({ userName, onLogout }) => {
  const [date, setDate] = useState(new Date());
  const [step, setStep] = useState(0); 
  
  const [petExp, setPetExp] = useState(() => {
    return Number(localStorage.getItem('petExp')) || 0;
  });

  const [diaryData, setDiaryData] = useState({
    weather: '', emotion: '', selectedQuestion: '', answer: '',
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
      const allQuestions = Object.values(questionDB).flat();
      const randomIndex = Math.floor(Math.random() * allQuestions.length);
      const newQuestion = allQuestions[randomIndex];

      setDiaryData({
        weather: '', emotion: '', selectedQuestion: newQuestion, answer: '',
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

  // 리포트 데이터 계산 로직
  const getReportData = () => {
    const diaries = Object.values(savedDiaries);
    const totalCount = diaries.length;
    const emotions = diaries.map(d => d.emotion).filter(Boolean);
    const mostCommonEmotion = emotions.sort((a,b) =>
          emotions.filter(v => v===a).length - emotions.filter(v => v===b).length
    ).pop() || "아직 없음";

    return { totalCount, mostCommonEmotion };
  };

  const { level, currentExp, stage } = getPetInfo();
  const { totalCount, mostCommonEmotion } = getReportData();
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

          {/* 분석 리포트 버튼 */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <button 
              className="report-btn" 
              onClick={() => setStep(100)}
              style={{ padding: '10px 20px', borderRadius: '20px', border: 'none', backgroundColor: '#6c5ce7', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}
            >
              일기 분석 리포트 보기
            </button>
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
      ) : step === 100 ? (
        /* 리포트 화면 (step 100) */
        <div className="step-container report-view">
          <div className="step-header">
            <h3>일기 분석 리포트</h3>
            <button className="close-btn" onClick={() => setStep(0)}>X</button>
          </div>
          <div className="step-content" style={{ textAlign: 'center' }}>
            <div className="report-card" style={{ background: '#fff', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              <h4>"{userName}"님의 기록 요약</h4>
              <hr />
              <p>📅 총 작성한 일기: <strong>{totalCount}개</strong></p>
              <p> 최근 자주 느낀 감정: <span style={{fontSize: '24px'}}>{mostCommonEmotion}</span></p>
              <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f1f2f6', borderRadius: '10px' }}>
                <p style={{ fontSize: '14px', color: '#666' }}>
                  {totalCount > 0 ? "꾸준히 기록하는 모습이 멋져요! 🚀" : "첫 일기를 작성하고 분석을 시작해보세요!"}
                </p>
              </div>
            </div>
            <button className="finish-btn" style={{ marginTop: '20px' }} onClick={() => setStep(0)}>메인으로 돌아가기</button>
          </div>
        </div>
      ) : (
        /* 일기 작성 단계 (step 1 ~ 6) */
        <div className="step-container">
          <div className="step-header">
            <span>{step} / 6 단계</span>
            <button className="close-btn" onClick={() => setStep(0)}>X</button>
          </div>

          {step === 1 && (
            <div className="step-content">
              <h3>오늘의 날씨 & 감정</h3>
              <div className="emoji-group">
                {weatherIcons.map(icon => (
                  <button key={icon} className={`emoji-btn ${diaryData.weather === icon ? 'active' : ''}`}
                    onClick={() => setDiaryData({...diaryData, weather: icon})}>{icon}</button>
                ))}
              </div>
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
              <div className="question-display" style={{ background: '#f8f9fa', padding: '15px', borderRadius: '10px', marginBottom: '15px', borderLeft: '5px solid #6c5ce7' }}>
                <p style={{ margin: 0, fontWeight: 'bold' }}>Q. {diaryData.selectedQuestion}</p>
              </div>
              <textarea 
                placeholder="답변을 입력해 주세요!"
                value={diaryData.answer} 
                onChange={(e)=> setDiaryData({...diaryData, answer: e.target.value})} 
              />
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
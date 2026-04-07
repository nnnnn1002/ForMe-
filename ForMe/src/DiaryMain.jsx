import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './DiaryMain.css';
import { questionDB } from './questions'; 
import confetti from 'canvas-confetti'; // 설치 확인!

const DiaryMain = ({ userName, onLogout }) => {
  const [date, setDate] = useState(new Date());
  const [step, setStep] = useState(0); 
  const [showSuccessModal, setShowSuccessModal] = useState(false); // 모달 상태
  
  const [petExp, setPetExp] = useState(() => {
    return Number(localStorage.getItem('petExp')) || 0;
  });

  const initialDiaryData = {
    weather: '', 
    emotion: '', 
    selectedQuestion: '', 
    answer: '',
    image: null, 
    timeLine: {
      period1: { menu: '', place: '' }, 
      period2: { menu: '', place: '' }, 
      period3: { menu: '', place: '' }  
    },
    summary: '', 
    tags: []
  };

  const [diaryData, setDiaryData] = useState(initialDiaryData);

  const [savedDiaries, setSavedDiaries] = useState(() => {
    const saved = localStorage.getItem('myDiaries');
    return saved ? JSON.parse(saved) : {};
  });

  const dateKey = date.toLocaleDateString();

  useEffect(() => {
    if (savedDiaries[dateKey]) {
      const savedData = savedDiaries[dateKey];
      const formattedTimeLine = (savedData.timeLine && savedData.timeLine.period1)
        ? savedData.timeLine
        : initialDiaryData.timeLine;

      setDiaryData({
        ...savedData,
        timeLine: formattedTimeLine
      });
    } else {
      const allQuestions = Object.values(questionDB).flat();
      const randomIndex = Math.floor(Math.random() * allQuestions.length);
      const newQuestion = allQuestions[randomIndex];

      setDiaryData({
        ...initialDiaryData,
        selectedQuestion: newQuestion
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
      
      // ✨ 꽃가루 팡!
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    
    setShowSuccessModal(true); // 모달 오픈
  };

  const getPetInfo = () => {
    const level = Math.floor(petExp / 100);
    const currentExp = petExp % 100;
    let stage = "🐣";
    if (level === 1) stage = "🐥";
    if (level >= 2) stage = "🐓";
    return { level, currentExp, stage };
  };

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

  const handleTimelineChange = (period, field, value) => {
    setDiaryData({
      ...diaryData,
      timeLine: { ...diaryData.timeLine, [period]: { ...diaryData.timeLine[period], [field]: value } }
    });
  };

  return (
    <div className="main-container">
      {/* 화면 전환 로직 시작 */}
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

          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <button className="report-btn" onClick={() => setStep(100)}>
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
                <p className="preview">"오늘은 {diaryData.summary || "..."} 하루입니다."</p>
                <button className="write-button" onClick={() => setStep(1)}>일기 수정하기</button>
              </div>
            ) : (
              <button className="write-button" onClick={() => setStep(1)}>오늘의 일기 쓰기</button>
            )}
          </div>
        </>
      ) : step === 100 ? (
        <div className="step-container report-view">
          <div className="step-header">
            <h3>일기 분석 리포트</h3>
            <button className="close-btn" onClick={() => setStep(0)}>X</button>
          </div>
          <div className="step-content" style={{ textAlign: 'center' }}>
            <div className="report-card">
              <h4>"{userName}"님의 기록 요약</h4>
              <hr />
              <p>📅 총 작성한 일기: <strong>{totalCount}개</strong></p>
              <p> 최근 자주 느낀 감정: <span style={{fontSize: '24px'}}>{mostCommonEmotion}</span></p>
            </div>
            <button className="finish-btn" style={{ marginTop: '20px' }} onClick={() => setStep(0)}>메인으로 돌아가기</button>
          </div>
        </div>
      ) : (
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
              <div className="question-display">
                <p>Q. {diaryData.selectedQuestion}</p>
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
              <h3>시간 흐름 기록</h3>
              <div className="timeline-container">
                {['period1', 'period2', 'period3'].map((pid, idx) => (
                  <div key={pid} className="timeline-item">
                    <p>기상 후 { (idx + 1) * 6 }시간</p>
                    <input type="text" placeholder="메뉴" value={diaryData.timeLine[pid].menu} onChange={(e) => handleTimelineChange(pid, 'menu', e.target.value)} />
                    <input type="text" placeholder="장소" value={diaryData.timeLine[pid].place} onChange={(e) => handleTimelineChange(pid, 'place', e.target.value)} />
                  </div>
                ))}
              </div>
              <div className="nav-btns">
                <button onClick={() => setStep(3)}>이전</button>
                <button onClick={() => setStep(5)}>다음</button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="step-content">
              <h3>오늘의 한 줄 요약</h3>
              <div className="summary-box">
                <span>오늘은</span>
                <input type="text" value={diaryData.summary} onChange={(e)=>setDiaryData({...diaryData, summary: e.target.value})} />
                <span>하루입니다.</span>
              </div>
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
      {/* 화면 전환 로직 끝 */}

      {/* 🌈 모달 (가장 바깥에 위치) */}
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content bounce-in">
            <div className="modal-pet-visual">{stage}</div>
            <h2>{savedDiaries[dateKey] ? "수정 완료!" : "기록 성공!"}</h2>
            <p className="modal-msg">
              {userName}님의 소중한 오늘이<br/>
              다이어리에 안전하게 담겼어요.
            </p>
            <div className="modal-exp-badge">+20 EXP</div>
            <button className="modal-confirm-btn" onClick={() => {
              setShowSuccessModal(false);
              setStep(0);
            }}>
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiaryMain;
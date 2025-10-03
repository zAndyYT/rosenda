import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart, faCake, faGift, faStar, faEnvelope, faEnvelopeOpen, faClock, faQuestion, faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import './App.css';
import messageText from './message.txt?raw';

// Agregar los iconos a la biblioteca
library.add(faHeart, faCake, faGift, faStar, faEnvelope, faEnvelopeOpen, faClock, faQuestion, faCheck, faTimes);

function App() {
  const [windowDimensions, setWindowDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [showConfetti, setShowConfetti] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [audioSrc, setAudioSrc] = useState('/audio/b-day.mp3');
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [countdown, setCountdown] = useState(calculateCountdown());
  const [allowAccess, setAllowAccess] = useState(false);
  const [message, setMessage] = useState('');
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [showReadingPrompt, setShowReadingPrompt] = useState(false);
  const [isBirthday, setIsBirthday] = useState(false);
  const [showBirthdayPrompt, setShowBirthdayPrompt] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [currentTermIndex, setCurrentTermIndex] = useState(0);
  
  // Estados para el sistema de preguntas
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showJokeTimer, setShowJokeTimer] = useState(false);
  const [jokeTimer, setJokeTimer] = useState(10);
  const [showJokeMessage, setShowJokeMessage] = useState(false);
  const [questionsCompleted, setQuestionsCompleted] = useState(false);
  const [showErrorNotification, setShowErrorNotification] = useState(false);
  const [showApologyPopups, setShowApologyPopups] = useState(false);
  const [currentApologyIndex, setCurrentApologyIndex] = useState(0);
  const [isApologyPhase, setIsApologyPhase] = useState(0); // 0: normal, 1: rápido, 2: disculpa, 3: reinicio
  const [jokeInputValue, setJokeInputValue] = useState('');
  const [showJokeCursor, setShowJokeCursor] = useState(false);
  const [jokeInputRef, setJokeInputRef] = useState(null);
  const [isWritingComplete, setIsWritingComplete] = useState(false);
  const [showTypingIndicator, setShowTypingIndicator] = useState(false);
  const [showHearts, setShowHearts] = useState(false);
  
  const audioRef = useRef(null);

  // Preguntas de acceso
  const questions = [
    {
      id: 1,
      question: "¿Dónde me conociste?",
      correctAnswers: ["universidad", "la universidad", "en la universidad", "universidad"],
      type: "text"
    },
    {
      id: 2,
      question: "¿En qué clase?",
      correctAnswers: ["matematicas", "las matematicas", "en las matematicas", "matemáticas", "las matemáticas", "en las matemáticas"],
      type: "text"
    },
    {
      id: 3,
      question: "¿Qué me regalaste?",
      correctAnswers: ["broma", "es broma", "es una broma"],
      type: "joke"
    }
  ];

  const terms = [
    {
      emoji: "⏰",
      title: "¡Feliz Cumpleaños Atrasado!",
      description: "Sí, llegué tarde a tu cumpleaños... pero como dicen, 'mejor tarde que nunca' 😅 ¡Espero que valga la pena la espera!"
    },
    {
      emoji: "🎂",
      title: "Pastel Digital (Sin Calorías)",
      description: "Este pastel virtual no se puede comer, pero tiene infinitas porciones de cariño y cero culpa. ¡Perfecto para cualquier día del año!"
    },
    {
      emoji: "🎁",
      title: "Regalo Tardío Premium",
      description: "Hecho con procrastinación de calidad y disculpas genuinas. Incluye: amor, arrepentimiento por la tardanza, y muchos efectos especiales ✨"
    },
    {
      emoji: "😅",
      title: "Disculpas Oficiales",
      description: "Me disculpo formalmente por llegar tarde a tu cumpleaños. Prometo ser más puntual... el próximo año (o tal vez no 🤷‍♂️)"
    },
    {
      emoji: "💌",
      title: "Carta de Disculpa Digital",
      description: "Como una carta de disculpa tradicional, pero con animaciones, música y la ventaja de que no se puede perder en el correo"
    },
    {
      emoji: "🎉",
      title: "Celebración Extendida",
      description: "¿Por qué celebrar solo un día cuando puedes celebrar todo el año? ¡Tu cumpleaños atrasado es válido hasta el próximo cumpleaños!"
    },
    {
      emoji: "🤗",
      title: "Abrazo Virtual Incluido",
      description: "Incluye un abrazo virtual de disculpa, sonrisas garantizadas y la promesa de que el próximo regalo llegará a tiempo (o eso espero 😊)"
    },
    {
      emoji: "👩‍💻",
      title: "Creado con Amor (y Tardanza)",
      description: "Hecho especialmente para ti, Rosenda, con todo el cariño del mundo y un poquito de vergüenza por llegar tarde. ¡Que lo disfrutes!"
    }
  ];

  // Mensajes de disculpa para la pregunta de broma (mejorados)
  const getApologyMessages = () => {
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? 'mañana' : hour < 18 ? 'tarde' : 'noche';
    
    return [
      `¡Perdón por llegar tarde a tu cumpleaños! 😅`,
      `Sí, soy el rey de la procrastinación... 🙈`,
      `Pero mira, al menos llegué, ¿verdad? 😊`,
      `¡Espero que valga la pena la espera! 🎁`,
      `Prometo ser más puntual... el próximo año 🤞`,
      `¡Tu cumpleaños atrasado es especial! 🎂`,
      `Me disculpo de todo corazón 💝`,
      `¡Gracias por ser tan paciente conmigo! 🤗`,
      `Desde la universidad hasta aquí... 💕`,
      `En matemáticas aprendí que 1+1=2, pero contigo es infinito ♾️`,
      `¡Buenos días, ${timeOfDay}! 🌅`,
      `Tu sonrisa vale más que cualquier regalo a tiempo 😊`,
      `¡Que este ${timeOfDay} sea perfecto para ti! ✨`,
      `En la clase de matemáticas nunca imaginé esto... 📚💕`,
      `¡Eres mi excepción favorita! 🌟`
    ];
  };

  const apologyMessages = getApologyMessages();

  useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!audioRef.current || !isCardOpen) return;

    const playAudio = async () => {
      try {
        audioRef.current.volume = 0.5;
        await audioRef.current.play();
      } catch (error) {
        console.log('Error en reproducción automática:', error);
      }
    };

    playAudio();
  }, [isCardOpen]);

  useEffect(() => {
    fetch(audioSrc)
      .then(response => {
        if (!response.ok) {
          setAudioSrc('https://raw.githubusercontent.com/tuusuario/birthday-app/main/public/audio/b-day.mp3');
        }
      })
      .catch(() => {
        setAudioSrc('https://raw.githubusercontent.com/tuusuario/birthday-app/main/public/audio/b-day.mp3');
      });
  }, []);

  // Función para calcular el tiempo restante
  function calculateCountdown() {
    const targetDate = new Date('2025-03-23T00:00:00');
    const now = new Date();
    const difference = targetDate.getTime() - now.getTime();

    if (difference <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    return {
      days,
      hours,
      minutes,
      seconds,
    };
  }

  // Actualizar el contador cada segundo
  useEffect(() => {
    const intervalId = setInterval(() => {
      const newCountdown = calculateCountdown();
      setCountdown(newCountdown);

      if (newCountdown.days === 0 && newCountdown.hours === 0 && newCountdown.minutes === 0 && newCountdown.seconds === 0) {
        setAllowAccess(true);
        clearInterval(intervalId);
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  // Permitir acceso a través de la URL
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#access') {
        setAllowAccess(true);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    // Cargar y formatear el mensaje
    const formatMessage = () => {
      const lines = messageText.split('\n').filter(line => line.trim() !== '');
      setMessage(lines);
    };

    formatMessage();
  }, []);

  useEffect(() => {
    if (isCardOpen) {
      setTimeout(() => {
        setShowReadingPrompt(true);
      }, 500);
    } else {
      setShowReadingPrompt(false);
      setIsReadingMode(false);
    }
  }, [isCardOpen]);

  useEffect(() => {
    const today = new Date();
    const birthday = new Date(2025, 2, 23); // Marzo es 2 porque los meses van de 0-11
    const isToday = today.getDate() === birthday.getDate() && 
                    today.getMonth() === birthday.getMonth() &&
                    today.getFullYear() === birthday.getFullYear();
    setIsBirthday(isToday);
  }, []);

  const handleNext = () => {
    if (currentTermIndex < terms.length - 1) {
      setCurrentTermIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentTermIndex > 0) {
      setCurrentTermIndex(prev => prev - 1);
    }
  };

  // Funciones para el sistema de preguntas
  const handleAnswerSubmit = (answer) => {
    const currentQ = questions[currentQuestion];
    const normalizedAnswer = answer.toLowerCase().trim();
    
    if (currentQ.type === "joke") {
      // Para la pregunta de broma, iniciar las ventanas flotantes de disculpa
      setShowApologyPopups(true);
      setCurrentApologyIndex(0);
      setIsApologyPhase(0);
      setUserAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
      
      // Primer mensaje lento (8 segundos)
      setTimeout(() => {
        setCurrentApologyIndex(1);
        setIsApologyPhase(1); // Cambiar a fase rápida
        
        // Mensajes súper rápidos (0.15 segundos cada uno - IMPOSIBLE DE LEER)
        const fastInterval = setInterval(() => {
          setCurrentApologyIndex(prev => {
            if (prev < apologyMessages.length - 1) {
              return prev + 1;
            } else {
              clearInterval(fastInterval);
              setShowApologyPopups(false);
              setIsApologyPhase(2); // Mostrar disculpa
              
              // Mostrar cuadro de disculpa por 3 segundos
              setTimeout(() => {
                setIsApologyPhase(3); // Reiniciar con 5 segundos
                setCurrentApologyIndex(0);
                setShowApologyPopups(true);
                
                // Reiniciar con 5 segundos normales
                const normalInterval = setInterval(() => {
                  setCurrentApologyIndex(prev => {
                    if (prev < apologyMessages.length - 1) {
                      return prev + 1;
                    } else {
                      clearInterval(normalInterval);
                      setShowApologyPopups(false);
                      // Después de los mensajes, iniciar el timer
                      setShowJokeTimer(true);
                      setJokeTimer(10);
                      return 0;
                    }
                  });
                }, 5000);
                
                return () => clearInterval(normalInterval);
              }, 3000);
              
              return 0;
            }
          });
        }, 150);
        
        return () => clearInterval(fastInterval);
      }, 8000);
      
      return;
    }
    
    const isCorrect = currentQ.correctAnswers.some(correctAnswer => 
      normalizedAnswer.includes(correctAnswer.toLowerCase())
    );
    
    if (isCorrect) {
      setUserAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        setQuestionsCompleted(true);
        setAllowAccess(true);
      }
    } else {
      // Mostrar notificación de error temporal
      setShowErrorNotification(true);
      setTimeout(() => {
        setShowErrorNotification(false);
      }, 2000);
    }
  };


  // Timer para la pregunta de broma
  useEffect(() => {
    let interval;
    if (showJokeTimer && jokeTimer > 0) {
      interval = setInterval(() => {
        setJokeTimer(prev => prev - 1);
      }, 1000);
    } else if (showJokeTimer && jokeTimer === 0) {
      setShowJokeTimer(false);
      setShowJokeMessage(true);
      setTimeout(() => {
        setShowJokeMessage(false);
        setQuestionsCompleted(true);
        setAllowAccess(true);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [showJokeTimer, jokeTimer]);

  // Efecto para la escritura automática en la pregunta de broma
  useEffect(() => {
    if (currentQuestion === 2 && questions[currentQuestion]?.type === "joke") {
      // Limpiar el input cuando llega a la pregunta de broma
      setJokeInputValue('');
      setShowJokeCursor(false);
      setIsWritingComplete(false);
      setShowTypingIndicator(true);
      setShowHearts(false);
      
      // Después de 1 segundo, empezar a escribir "Rosenda"
      const writeTimeout = setTimeout(() => {
        setShowTypingIndicator(false);
        setShowHearts(true);
        
        const firstPart = "Rosenda";
        let currentIndex = 0;
        
        const writeFirstInterval = setInterval(() => {
          if (currentIndex < firstPart.length) {
            setJokeInputValue(firstPart.substring(0, currentIndex + 1));
            currentIndex++;
          } else {
            clearInterval(writeFirstInterval);
            
            // Pausa de 2 segundos después de "Rosenda"
            setTimeout(() => {
              // Efecto de borrado
              let deleteIndex = firstPart.length;
              const deleteInterval = setInterval(() => {
                if (deleteIndex > 0) {
                  setJokeInputValue(firstPart.substring(0, deleteIndex - 1));
                  deleteIndex--;
                } else {
                  clearInterval(deleteInterval);
                  
                  // Pausa dramática después de borrar
                  setTimeout(() => {
                    const fullText = "You are one of my exceptions";
                    let secondIndex = 0;
                    
                    const writeSecondInterval = setInterval(() => {
                      if (secondIndex < fullText.length) {
                        setJokeInputValue(fullText.substring(0, secondIndex + 1));
                        secondIndex++;
                      } else {
                        clearInterval(writeSecondInterval);
                        setShowJokeCursor(true);
                        setIsWritingComplete(true);
                        setShowHearts(false);
                        
                        // Hacer scroll al final del texto para móviles
                        setTimeout(() => {
                          const input = document.querySelector('.joke-input');
                          if (input) {
                            input.scrollLeft = input.scrollWidth;
                            input.classList.add('final-text');
                            setTimeout(() => {
                              input.classList.remove('final-text');
                            }, 300);
                          }
                        }, 100);
                      }
                    }, 80); // Escribe más rápido para el efecto final
                    
                    return () => clearInterval(writeSecondInterval);
                  }, 1000);
                }
              }, 50); // Borra más rápido
              
              return () => clearInterval(deleteInterval);
            }, 2000);
          }
        }, 120); // Escribe "Rosenda" un poco más lento
        
        return () => clearInterval(writeFirstInterval);
      }, 1000);
      
      return () => clearTimeout(writeTimeout);
    }
  }, [currentQuestion]);

  // Pantalla de ventanas flotantes de disculpa
  if (showApologyPopups) {
    return (
      <div className="apology-container">
        <div className={`apology-popup ${isApologyPhase === 1 ? 'fast-mode' : ''}`}>
          <div className="apology-content">
            <div className="apology-emoji">😅</div>
            <h2 className={isApologyPhase === 1 ? 'fast-text' : ''}>{apologyMessages[currentApologyIndex]}</h2>
            <div className="apology-dots">
              {apologyMessages.map((_, index) => (
                <div 
                  key={index} 
                  className={`apology-dot ${index === currentApologyIndex ? 'active' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla de disculpa por la confusión
  if (isApologyPhase === 2) {
    return (
      <div className="apology-container">
        <div className="apology-popup confusion-apology">
          <div className="apology-content">
            <div className="apology-emoji">😅</div>
            <h2>¡Perdón por eso!</h2>
            <p>Pero lo tenía que hacer... jaja 😂</p>
            <p>Ahora sí, con calma:</p>
          </div>
        </div>
      </div>
    );
  }

  // Componente de preguntas de acceso
  if (!questionsCompleted && !showJokeTimer && !showJokeMessage) {
    return (
      <div className="questions-container">
        {/* Notificación de error */}
        {showErrorNotification && (
          <div className="error-notification">
            <div className="error-notification-content">
              <FontAwesomeIcon icon={faTimes} className="error-icon" />
              <span>Respuesta incorrecta. ¡Inténtalo de nuevo! 😊</span>
            </div>
          </div>
        )}
        
        <div className="question-card">
          <div className="question-header">
            <FontAwesomeIcon icon={faQuestion} className="question-icon" />
            <h2>Pregunta {currentQuestion + 1} de {questions.length}</h2>
          </div>
          
          <div className="question-content">
            <h3>{questions[currentQuestion].question}</h3>
            
            {questions[currentQuestion].type === "text" ? (
              <div className="answer-input-container">
                <input
                  type="text"
                  placeholder="Escribe tu respuesta aquí..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAnswerSubmit(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="answer-input"
                />
                <button 
                  onClick={(e) => {
                    const input = e.target.previousElementSibling;
                    handleAnswerSubmit(input.value);
                    input.value = '';
                  }}
                  className="submit-button"
                >
                  <FontAwesomeIcon icon={faCheck} />
                </button>
              </div>
            ) : (
              <div className="joke-question">
                <p>Esta es una pregunta especial... 🤔</p>
                <div className="joke-input-container">
                  <input
                    type="text"
                    value={jokeInputValue}
                    readOnly
                    className="joke-input"
                    placeholder="Someone is typing..."
                    style={{
                      position: 'relative',
                      textAlign: 'left',
                      paddingRight: '40px'
                    }}
                  />
                  {showTypingIndicator && (
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  )}
                  {showJokeCursor && (
                    <span className="joke-cursor">|</span>
                  )}
                </div>
                {showHearts && (
                  <div className="hearts-container">
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className="floating-heart"
                        style={{
                          left: `${Math.random() * 100}%`,
                          animationDelay: `${Math.random() * 2}s`,
                          animationDuration: `${2 + Math.random() * 2}s`
                        }}
                      >
                        💕
                      </div>
                    ))}
                  </div>
                )}
                <button 
                  onClick={() => {
                    handleAnswerSubmit(jokeInputValue || "cualquier cosa");
                  }}
                  className="joke-button"
                  disabled={!isWritingComplete}
                >
                  {isWritingComplete ? "Responder" : "Escribiendo..."}
                </button>
              </div>
            )}
          </div>
          
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla del timer de la broma
  if (showJokeTimer) {
    return (
      <div className="joke-timer-container">
        <div className="joke-timer-card">
          <div className="timer-display">
            <FontAwesomeIcon icon={faClock} className="timer-icon" />
            <h2>¡Espera un momento!</h2>
            <div className="countdown-number">{jokeTimer}</div>
            <p>Verificando tu respuesta...</p>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla del mensaje de broma
  if (showJokeMessage) {
    return (
      <div className="joke-message-container">
        <div className="joke-message-card">
          <div className="joke-emoji">😄</div>
          <h2>¡Es broma!</h2>
          <p>¡Te atrapé! 😂</p>
          <p>Ahora sí puedes ver tu sorpresa especial</p>
        </div>
      </div>
    );
  }

  if (!acceptedTerms) {
    return (
      <div className="terms-container">
        <h1 className="terms-title">Términos y Condiciones</h1>
        
        <div className="terms-carousel-container">
          <div className="terms-carousel" style={{
            transform: `translateX(-${currentTermIndex * 100}%)`
          }}>
            {terms.map((term, index) => (
              <div key={index} className="terms-slide">
                <div style={{
                  fontSize: isMobile ? '50px' : '80px',
                  animation: 'bounce 2s infinite',
                  filter: 'drop-shadow(0 0 10px rgba(255, 107, 157, 0.5))'
                }}>
                  {term.emoji}
                </div>
                
                <h3 style={{
                  fontSize: isMobile ? '24px' : '32px',
                  margin: '20px 0',
                  color: '#ffffff',
                  textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)'
                }}>
                  {term.title}
                </h3>
                
                <p style={{
                  fontSize: isMobile ? '16px' : '18px',
                  color: '#ffffff',
                  lineHeight: '1.6',
                  textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)'
                }}>
                  {term.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '10px',
          padding: '20px',
          width: '100%',
          maxWidth: '600px',
          justifyContent: 'center'
        }}>
          <button
            onClick={handlePrev}
            disabled={currentTermIndex === 0}
            style={{
              opacity: currentTermIndex === 0 ? 0.5 : 1,
              cursor: currentTermIndex === 0 ? 'not-allowed' : 'pointer'
            }}
          >
            ← Anterior
          </button>
          
          {currentTermIndex === terms.length - 1 ? (
            <button onClick={() => setAcceptedTerms(true)}>
              ¡Acepto el riesgo de sonreír! 😊
            </button>
          ) : (
            <button onClick={handleNext}>
              Siguiente →
            </button>
          )}
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          marginTop: '10px',
          justifyContent: 'center'
        }}>
          {terms.map((_, index) => (
            <div
              key={index}
              style={{
                width: isMobile ? '8px' : '12px',
                height: isMobile ? '8px' : '12px',
                borderRadius: '50%',
                background: index === currentTermIndex ? '#ff6b9d' : 'rgba(255, 255, 255, 0.3)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                boxShadow: index === currentTermIndex ? '0 0 10px rgba(255, 107, 157, 0.5)' : 'none'
              }}
              onClick={() => setCurrentTermIndex(index)}
            />
          ))}
        </div>
      </div>
    );
  }

  if (isBirthday && showBirthdayPrompt) {
    return (
      <div className="birthday-prompt-container" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(135deg, #ff6b9d, #ff8fab)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        overflow: 'hidden'
      }}>
        <div style={{
          background: isMobile ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.9)',
          padding: isMobile ? '25px' : '40px',
          borderRadius: '30px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          textAlign: 'center',
          maxWidth: isMobile ? '90%' : '600px',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          maxHeight: '90vh',
          overflow: 'auto'
        }}>
          <div style={{
            fontSize: isMobile ? '3rem' : '4rem',
            marginBottom: '20px',
            animation: 'floatEmoji 2s ease-in-out infinite'
          }}>
            <span role="img" aria-label="birthday">🎂</span>{' '}
            <span role="img" aria-label="sparkles">✨</span>
          </div>
          <h1 style={{
            color: '#ff6b9d',
            fontSize: isMobile ? '1.8rem' : '2.5rem',
            marginBottom: '20px',
            fontWeight: '700'
          }}>
            ¡HOY ES TU DÍA ESPECIAL!
          </h1>
          <p style={{
            color: '#666',
            fontSize: isMobile ? '1.1rem' : '1.3rem',
            marginBottom: '30px',
            lineHeight: '1.5'
          }}>
            Rosenda, ha llegado el momento de celebrar tu cumpleaños. 
            ¿Estás lista para ver tu sorpresa especial?
          </p>
          <button
            onClick={() => setShowBirthdayPrompt(false)}
            style={{
              background: '#ff6b9d',
              color: 'white',
              border: 'none',
              padding: isMobile ? '15px 30px' : '20px 40px',
              borderRadius: '30px',
              fontSize: isMobile ? '1.1rem' : '1.2rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 5px 20px rgba(255, 107, 157, 0.3)',
              width: isMobile ? '100%' : 'auto'
            }}
          >
            ¡Sí, quiero ver mi sorpresa! 🎁
          </button>
        </div>
      </div>
    );
  }

  if (!allowAccess) {
    return (
      <div className="countdown-container">
        <h2 className="countdown-title">
          <FontAwesomeIcon icon={faClock} className="floating" /> 
          ¡Falta poco para tu día especial!
        </h2>
        <div className="countdown-grid">
          <div className="countdown-item">
            <span className="countdown-number">{countdown.days}</span>
            <span className="countdown-label">Días</span>
          </div>
          <div className="countdown-item">
            <span className="countdown-number">{countdown.hours}</span>
            <span className="countdown-label">Horas</span>
          </div>
          <div className="countdown-item">
            <span className="countdown-number">{countdown.minutes}</span>
            <span className="countdown-label">Minutos</span>
          </div>
          <div className="countdown-item">
            <span className="countdown-number">{countdown.seconds}</span>
            <span className="countdown-label">Segundos</span>
          </div>
        </div>
        <div className="countdown-message">
          <p>¡Pronto podrás ver tu sorpresa especial!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <audio 
        ref={audioRef}
        src={audioSrc} 
        loop 
        preload="auto"
        onLoadedData={() => {
          setAudioLoaded(true);
          if (audioRef.current) {
            audioRef.current.volume = 0.5;
          }
        }}
      />
      
      {showConfetti && (
        <Confetti
          width={windowDimensions.width}
          height={windowDimensions.height}
          recycle={false}
          numberOfPieces={isMobile ? 30 : 100}
          gravity={0.2}
          initialVelocityY={15}
          tweenDuration={2000}
          colors={['#ff6b9d', '#ff9d6b', '#ffcd6b']}
        />
      )}

      <div className="floating-hearts">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="floating-heart"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            <FontAwesomeIcon icon={faHeart} style={{ color: '#ff6b9d' }} />
          </div>
        ))}
      </div>

      <div className="fade-in">
        <h1 className="birthday-title">
          <FontAwesomeIcon icon={faCake} className="cake-icon" />
          ¡Feliz Cumpleaños Rosenda!
          <FontAwesomeIcon icon={faCake} className="cake-icon" />
        </h1>
      </div>

      <div className="birthday-subtitle-container fade-in">
        <p className="birthday-subtitle">
          <FontAwesomeIcon icon={faStar} className="star-icon" />
          Hoy es tu día especial
          <FontAwesomeIcon icon={faStar} className="star-icon" />
        </p>
      </div>

      <button
        className="card-button"
        onClick={() => {
          setIsCardOpen(true);
          setShowConfetti(true);
        }}
        style={{ 
          display: isCardOpen ? 'none' : 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px'
        }}
      >
        <FontAwesomeIcon icon={faEnvelope} /> Abrir carta especial
      </button>

      <AnimatePresence>
        {isCardOpen && (
          <div 
            className={`birthday-card fade-in ${isReadingMode ? 'reading-mode' : ''}`}
            style={{ 
              background: 'linear-gradient(135deg, #fff5f8, #fff)',
              borderRadius: isReadingMode ? '0' : '20px',
              padding: isReadingMode ? '20px' : '30px',
              maxWidth: isReadingMode ? '100%' : '500px',
              margin: isReadingMode ? '0' : '20px auto',
              boxShadow: isReadingMode ? 'none' : '0 10px 30px rgba(255, 107, 157, 0.2)',
              position: 'relative',
              overflow: 'auto',
              transition: 'all 0.3s ease',
              maxHeight: isReadingMode ? '100vh' : '80vh',
            }}
          >
            <div className="card-buttons" style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              display: 'flex',
              gap: '10px',
              zIndex: 1000
            }}>
              <button
                className="close-card-button"
                onClick={() => {
                  setIsCardOpen(false);
                  setIsReadingMode(false);
                  setShowReadingPrompt(false);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.2rem',
                  color: '#ff6b9d',
                  cursor: 'pointer',
                  padding: '5px'
                }}
              >
                <FontAwesomeIcon icon={faEnvelopeOpen} />
              </button>
            </div>

            {showReadingPrompt && isMobile && (
              <div className="reading-prompt" style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                background: 'white',
                padding: '25px',
                borderRadius: '20px',
                boxShadow: '0 5px 25px rgba(0,0,0,0.2)',
                zIndex: 1001,
                textAlign: 'center',
                maxWidth: '90%',
                width: '320px',
                border: '2px solid rgba(255, 107, 157, 0.3)'
              }}>
                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontSize: '2rem', marginBottom: '15px', display: 'block' }}>📱</span>
                  <p style={{ 
                    marginBottom: '15px', 
                    color: '#333',
                    fontSize: '1.1rem',
                    lineHeight: '1.4'
                  }}>
                    Hemos detectado que estás en un dispositivo móvil. ¿Deseas activar el modo lectura para una experiencia más cómoda?
                  </p>
                </div>
                <div style={{ 
                  display: 'flex', 
                  gap: '10px', 
                  justifyContent: 'center'
                }}>
                  <button
                    onClick={() => {
                      setIsReadingMode(true);
                      setShowReadingPrompt(false);
                    }}
                    style={{
                      background: '#ff6b9d',
                      color: 'white',
                      border: 'none',
                      padding: '12px 25px',
                      borderRadius: '25px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '500',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Activar
                  </button>
                  <button
                    onClick={() => setShowReadingPrompt(false)}
                    style={{
                      background: '#f0f0f0',
                      color: '#666',
                      border: 'none',
                      padding: '12px 25px',
                      borderRadius: '25px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '500',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    No, gracias
                  </button>
                </div>
              </div>
            )}

            <div className="message fade-in" style={{
              fontSize: isReadingMode ? '1.2rem' : '1rem',
              lineHeight: isReadingMode ? '1.8' : '1.6',
              padding: isReadingMode ? '10px' : '0',
              maxWidth: isReadingMode ? '100%' : 'none',
              margin: '0 auto',
              overflowY: 'auto'
            }}>
              <p style={{ 
                fontSize: isReadingMode ? '1.6rem' : '1.4rem', 
                marginBottom: '20px', 
                color: '#000',
                textAlign: isReadingMode ? 'left' : 'center'
              }}>
                Querida <span style={{ fontWeight: 'bold', color: '#ff6b9d' }}>Rosenda</span>
              </p>
              {message && message.map((paragraph, index) => (
                <p key={index} style={{ 
                  color: '#000', 
                  marginBottom: '1rem',
                  textAlign: isReadingMode ? 'left' : 'center',
                  maxWidth: isReadingMode ? '800px' : 'none',
                  margin: isReadingMode ? '0 auto 1rem' : '0 0 1rem'
                }}>
                  {paragraph}
                  {index === message.length - 1 && (
                    <FontAwesomeIcon 
                      icon={faHeart} 
                      style={{ color: '#ff4785', marginLeft: '5px' }} 
                      className="beating-heart" 
                    />
                  )}
                </p>
              ))}
              <div style={{ 
                textAlign: 'center', 
                marginTop: '20px',
                display: isReadingMode ? 'none' : 'block'
              }}>
                <FontAwesomeIcon 
                  icon={faGift} 
                  style={{ fontSize: '3rem', color: '#ff6b9d' }}
                  className="gift-icon" 
                />
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      <button
        className="card-button confetti-button"
        onClick={() => setShowConfetti(true)}
        style={{
          background: 'linear-gradient(135deg, #ffcd6b, #ff9d6b)',
          padding: '10px 20px',
          marginTop: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        ¡Más Confeti! <FontAwesomeIcon icon={faStar} className="star-icon" />
      </button>
    </div>
  );
}

export default App;

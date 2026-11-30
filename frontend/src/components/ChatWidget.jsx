import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, RefreshCw } from './common/Icon';
import { sendMessage } from '../services/chatbot';
import './ChatWidget.css';

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [
    { id: 1, text: "Xin chào! Mình có thể giúp bạn tìm việc phù hợp hôm nay.", sender: 'bot', time: new Date() }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen, isTyping]);

  // Hỗ trợ phím Escape để đóng nhanh cửa sổ chat
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSend = async (text) => {
    if (!text.trim()) return;
    
    const newMsg = { id: Date.now(), text, sender: 'user', time: new Date() };
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');
    setIsTyping(true);
    setError(false);

    try {
      const response = await sendMessage(text, messages);
      setMessages(prev => [...prev, { id: Date.now(), text: response, sender: 'bot', time: new Date() }]);
    } catch {
      setError(true);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickReply = (text) => {
    handleSend(text);
  };

  return (
    <>
      {/* Floating Action Button: Bấm để mở hoặc bấm lại để đóng */}
      <button
        type="button"
        className={`jobviet-chat-fab ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Đóng trợ lý chat' : 'Mở trợ lý JobViet'}
        title={isOpen ? 'Đóng trợ lý chat (Esc)' : 'Trợ lý JobViet'}
      >
        {isOpen ? (
          <X size={24} color="#FFFFFF" />
        ) : (
          <>
            <MessageSquare size={24} color="#FFFFFF" />
            <span className="jobviet-chat-badge"></span>
          </>
        )}
      </button>

      {/* Chat Window */}
      <div className={`jobviet-chat-window ${isOpen ? 'open' : ''}`}>
        <div className="jobviet-chat-header">
          <div className="jobviet-chat-header-info">
            <div className="jobviet-chat-avatar">
              <Bot size={20} />
              <span className="jobviet-status-dot"></span>
            </div>
            <div className="jobviet-chat-title-group">
              <h4>Trợ lý JobViet</h4>
              <p>Trực tuyến • Sẵn sàng hỗ trợ</p>
            </div>
          </div>
          
          {/* Nút đóng X rõ ràng, nổi bật ở góc phải header */}
          <button
            type="button"
            className="jobviet-chat-close-btn"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng cửa sổ chat"
            title="Đóng cửa sổ chat (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        <div className="jobviet-chat-body">
          <div className="jobviet-chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`jobviet-message-wrapper ${msg.sender}`}>
                <div className="jobviet-message-bubble">{msg.text}</div>
                <div className="jobviet-message-time">
                  {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="jobviet-message-wrapper bot">
                <div className="jobviet-message-bubble typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            
            {error && (
              <div className="jobviet-chat-error">
                <p>Xin lỗi, có lỗi xảy ra, vui lòng thử lại</p>
                <button
                  type="button"
                  onClick={() => handleSend(messages[messages.length - 1].text)}
                >
                  <RefreshCw size={14} /> Thử lại
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="jobviet-chat-suggestions">
            <button type="button" onClick={() => handleQuickReply('Tìm việc IT')}>Tìm việc IT</button>
            <button type="button" onClick={() => handleQuickReply('Cách tạo CV')}>Cách tạo CV</button>
            <button type="button" onClick={() => handleQuickReply('Việc làm lương cao')}>Việc làm lương cao</button>
            <button type="button" onClick={() => handleQuickReply('Liên hệ nhà tuyển dụng')}>Liên hệ nhà tuyển dụng</button>
          </div>
        </div>

        <div className="jobviet-chat-footer">
          <input 
            type="text" 
            placeholder="Nhập tin nhắn..." 
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend(inputValue)}
          />
          <button
            type="button"
            onClick={() => handleSend(inputValue)}
            disabled={!inputValue.trim()}
            aria-label="Gửi tin nhắn"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </>
  );
};

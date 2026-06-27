import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';

export default function Inbox() {
    const { user } = useAuth();
    const [threads, setThreads] = useState([]);
    const [selectedThread, setSelectedThread] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessageText, setNewMessageText] = useState('');
    const [loadingThreads, setLoadingThreads] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    
    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Fetch chat threads
    const fetchThreads = async () => {
        try {
            const res = await axios.get('/chats');
            if (res.data.success) {
                setThreads(res.data.chats);
            }
        } catch (err) {
            console.error("Failed to fetch chat threads:", err);
        } finally {
            setLoadingThreads(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchThreads();
        }
    }, [user]);

    // Fetch messages and establish socket connection when selecting a thread
    useEffect(() => {
        if (!selectedThread || !user) return;

        const fetchMessages = async () => {
            setLoadingMessages(true);
            try {
                const res = await axios.get(`/messages/${selectedThread.listing._id}/${selectedThread.otherUser._id}`);
                if (res.data.success) {
                    setMessages(res.data.messages);
                }
            } catch (err) {
                console.error("Failed to fetch messages:", err);
            } finally {
                setLoadingMessages(false);
            }
        };

        fetchMessages();

        // Connect socket
        socketRef.current = io(import.meta.env.VITE_API_URL || '');

        // Define room: listingId_guestId
        // The guest is the participant who is NOT the owner of the listing
        const isCurrentUserOwner = selectedThread.listing.owner?.toString() === user._id.toString();
        const guestId = isCurrentUserOwner ? selectedThread.otherUser._id : user._id;
        const room = `${selectedThread.listing._id}_${guestId}`;

        socketRef.current.emit("join_room", { room });

        socketRef.current.on("receive_message", (message) => {
            setMessages(prev => [...prev, message]);
            
            // Update threads list to show latest message preview
            setThreads(prevThreads => {
                return prevThreads.map(thread => {
                    const isMatch = thread.listing._id === selectedThread.listing._id && 
                                    thread.otherUser._id === selectedThread.otherUser._id;
                    if (isMatch) {
                        return {
                            ...thread,
                            lastMessage: message.text,
                            lastMessageTime: message.createdAt
                        };
                    }
                    return thread;
                });
            });
        });

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [selectedThread, user]);

    // Auto-scroll messages to bottom
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessageText.trim() || !socketRef.current || !selectedThread) return;

        const isCurrentUserOwner = selectedThread.listing.owner?.toString() === user._id.toString();
        const guestId = isCurrentUserOwner ? selectedThread.otherUser._id : user._id;
        const room = `${selectedThread.listing._id}_${guestId}`;

        socketRef.current.emit("send_message", {
            room,
            senderId: user._id,
            receiverId: selectedThread.otherUser._id,
            listingId: selectedThread.listing._id,
            text: newMessageText
        });

        setNewMessageText('');
    };

    if (loadingThreads) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4 mb-5">
            <h2 className="fw-bold mb-4">
                <i className="fa-solid fa-comments text-danger me-2"></i>Inbox
            </h2>

            <div className="row border rounded-4 overflow-hidden bg-white shadow-sm" style={{ height: '70vh' }}>
                {/* Threads Sidebar */}
                <div className="col-md-4 border-end p-0 d-flex flex-column h-100 bg-light">
                    <div className="p-3 border-bottom bg-white fw-bold text-muted small">CONVERSATIONS</div>
                    <div className="flex-grow-1 overflow-y-auto">
                        {threads.length > 0 ? (
                            <div className="list-group list-group-flush">
                                {threads.map((thread) => {
                                    const isSelected = selectedThread && 
                                        selectedThread.listing._id === thread.listing._id && 
                                        selectedThread.otherUser._id === thread.otherUser._id;
                                    return (
                                        <button 
                                            key={`${thread.listing._id}_${thread.otherUser._id}`}
                                            className={`list-group-item list-group-item-action border-bottom p-3 text-start d-flex gap-3 align-items-center ${isSelected ? 'active bg-danger text-white' : ''}`}
                                            onClick={() => setSelectedThread(thread)}
                                        >
                                            <img 
                                                src={thread.listing.image?.url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e'} 
                                                alt="listing" 
                                                className="rounded-3" 
                                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                            />
                                            <div className="flex-grow-1 min-width-0">
                                                <div className="d-flex justify-content-between align-items-baseline">
                                                    <h6 className="mb-0 fw-bold text-truncate" style={{ maxWidth: '140px' }}>{thread.listing.title}</h6>
                                                    <span className={`small ${isSelected ? 'text-white-50' : 'text-muted'}`} style={{ fontSize: '0.70rem' }}>
                                                        {new Date(thread.lastMessageTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                                    </span>
                                                </div>
                                                <div className={`small mb-1 ${isSelected ? 'text-white' : 'text-danger fw-semibold'}`}>
                                                    @{thread.otherUser.username}
                                                </div>
                                                <p className={`small mb-0 text-truncate ${isSelected ? 'text-white-50' : 'text-muted'}`}>
                                                    {thread.lastMessage}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center p-5 text-muted">
                                <i className="fa-regular fa-message fs-1 mb-2 text-secondary"></i>
                                <p className="small mb-0">No conversations yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Panel */}
                <div className="col-md-8 p-0 d-flex flex-column h-100 bg-white">
                    {selectedThread ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-3 border-bottom d-flex justify-content-between align-items-center bg-light">
                                <div>
                                    <h6 className="mb-0 fw-bold">Chat with @{selectedThread.otherUser.username}</h6>
                                    <Link to={`/listings/${selectedThread.listing._id}`} className="small text-danger text-decoration-none">
                                        Property: {selectedThread.listing.title}
                                    </Link>
                                </div>
                                <div className="text-muted fw-bold small">&#8377;{selectedThread.listing.price?.toLocaleString('en-IN')}/night</div>
                            </div>

                            {/* Messages Container */}
                            <div className="flex-grow-1 p-3 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
                                {loadingMessages ? (
                                    <div className="d-flex justify-content-center align-items-center h-100">
                                        <div className="spinner-border text-danger" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="d-flex flex-column gap-2">
                                        {messages.map((msg) => {
                                            const isMe = msg.sender._id?.toString() === user._id?.toString();
                                            return (
                                                <div 
                                                    key={msg._id || Math.random()} 
                                                    className={`d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'}`}
                                                >
                                                    <div 
                                                        className={`p-2 px-3 rounded-4 text-white small ${isMe ? 'bg-danger' : 'bg-secondary'}`}
                                                        style={{ maxWidth: '70%' }}
                                                    >
                                                        {msg.text}
                                                    </div>
                                                    <span className="text-muted" style={{ fontSize: '0.65rem', marginTop: '2px', padding: '0 4px' }}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>
                                )}
                            </div>

                            {/* Message input */}
                            <div className="p-3 border-top bg-white">
                                <form onSubmit={handleSendMessage} className="d-flex gap-2">
                                    <input 
                                        type="text" 
                                        className="form-control rounded-pill px-3" 
                                        placeholder="Type a message..." 
                                        value={newMessageText}
                                        onChange={(e) => setNewMessageText(e.target.value)}
                                        required 
                                    />
                                    <button 
                                        type="submit" 
                                        className="btn btn-danger rounded-circle d-flex align-items-center justify-content-center"
                                        style={{ width: '45px', height: '45px', border: 'none' }}
                                    >
                                        <i className="fa-solid fa-paper-plane text-white"></i>
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="d-flex flex-column justify-content-center align-items-center h-100 text-muted bg-light">
                            <i className="fa-solid fa-comments fs-1 mb-2 text-secondary"></i>
                            <h5 className="fw-bold">Your Conversations</h5>
                            <p className="small mb-0">Select a chat from the sidebar to view messages.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

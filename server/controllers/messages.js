const Message = require("../models/message.js");

// Get all active chats/conversations for the logged-in user
module.exports.getChats = async (req, res) => {
    const userId = req.user._id;
    try {
        const messages = await Message.find({
            $or: [{ sender: userId }, { receiver: userId }]
        })
        .populate("sender", "username email")
        .populate("receiver", "username email")
        .populate("listing", "title image price location country owner")
        .sort({ createdAt: -1 });

        const chatsMap = new Map();
        for (let msg of messages) {
            if (!msg.listing) continue; // Skip if listing has been deleted
            
            const otherUser = msg.sender._id.toString() === userId.toString() ? msg.receiver : msg.sender;
            const key = `${msg.listing._id.toString()}_${otherUser._id.toString()}`;
            
            if (!chatsMap.has(key)) {
                chatsMap.set(key, {
                    listing: msg.listing,
                    otherUser: otherUser,
                    lastMessage: msg.text,
                    lastMessageTime: msg.createdAt,
                });
            }
        }

        const chats = Array.from(chatsMap.values());
        res.json({ success: true, chats });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// Get the chat message history between the current user and another user for a specific listing
module.exports.getMessages = async (req, res) => {
    const userId = req.user._id;
    const { listingId, otherUserId } = req.params;
    try {
        const messages = await Message.find({
            listing: listingId,
            $or: [
                { sender: userId, receiver: otherUserId },
                { sender: otherUserId, receiver: userId }
            ]
        })
        .populate("sender", "username")
        .populate("receiver", "username")
        .sort({ createdAt: 1 });

        res.json({ success: true, messages });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

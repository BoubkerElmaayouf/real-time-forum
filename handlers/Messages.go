package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"

	"real_time_forum/database"
)

// Message represents a message in the Messages table
type Message struct {
	MessageID  int    `json:"message_id"`
	SenderID   int    `json:"sender_id"`
	ReceiverID int    `json:"receiver_id"`
	Content    string `json:"content"`
	SentAt     string `json:"sent_at"`
}

// GetMessages retrieves the last 10 messages between two users
func Getmessages(w http.ResponseWriter, r *http.Request) {
	// Parse query parameters
	senderID, err := strconv.Atoi(r.URL.Query().Get("user_id"))
	if err != nil {
		http.Error(w, "Invalid sender_id", http.StatusBadRequest)
		return
	}
	offset, err := strconv.Atoi(r.URL.Query().Get("offset"))
	if err != nil {
		http.Error(w, "Invalid offset", http.StatusBadRequest)
		return
	}


	session, err := store.Get(r, "user-session")
	if err != nil {
		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}

	// Check if the user is logged in
	reqUserID, ok := session.Values["user_id"].(int)
	if !ok || reqUserID == 0 {
		http.Error(w, "Unauthorized: User not logged in", http.StatusUnauthorized)
		return
	}


	// Query the database for the last 10 messages between the two users
	rows, err := database.DB.Query(`
SELECT message_id, sender_id, receiver_id, content, sent_at
FROM Messages
WHERE (sender_id = ? AND receiver_id = ?)
   OR (sender_id = ? AND receiver_id = ?)
ORDER BY sent_at DESC
LIMIT 10 OFFSET ?;
	`, senderID, reqUserID, reqUserID, senderID,offset)
	if err != nil {
		log.Printf("Database error: %v", err)
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	// Iterate through the rows and collect messages
	var messages []Message
	for rows.Next() {
		var msg Message
		err := rows.Scan(&msg.MessageID, &msg.SenderID, &msg.ReceiverID, &msg.Content, &msg.SentAt)
		if err != nil {
			log.Printf("Error scanning row: %v", err)
			http.Error(w, "Database error", http.StatusInternalServerError)
			return
		}
		messages = append(messages, msg)
	}

	// Check for errors during iteration
	if err = rows.Err(); err != nil {
		log.Printf("Row iteration error: %v", err)
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}

	// Return the messages as JSON
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(messages); err != nil {
		log.Printf("Error encoding JSON: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}
}

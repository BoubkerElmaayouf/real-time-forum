package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"

	"real_time_forum/database"
)

type ReactionRequest struct {
	PostID   string `json:"post_id"`
	Reaction string `json:"reaction"` // "LIKE" or "DISLIKE"
}

type ReactionResponse struct {
	Success  bool   `json:"success"`
	Message  string `json:"message"`
	Likes    int    `json:"likes"`
	Dislikes int    `json:"dislikes"`
}

func ReactionHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Parse the request body into the ReactionRequest struct
	var req ReactionRequest
	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		fmt.Println("Error decoding request body:", err)
		http.Error(w, `{"success": false, "message": "Invalid request body"}`, http.StatusBadRequest)
		return
	}

	// Validate the reaction type
	if req.Reaction != "LIKE" && req.Reaction != "DISLIKE" {
		http.Error(w, `{"success": false, "message": "Invalid reaction type"}`, http.StatusBadRequest)
		return
	}

	// Retrieve the session
	session, err := store.Get(r, "user-session")
	if err != nil {
		fmt.Println("Error retrieving session:", err)
		http.Error(w, `{"success": false, "message": "Session error"}`, http.StatusInternalServerError)
		return
	}

	// Check if the user is logged in
	userID, ok := session.Values["user_id"].(int)
	if !ok || userID == 0 {
		http.Error(w, `{"success": false, "message": "Unauthorized: User not logged in"}`, http.StatusUnauthorized)
		return
	}

	// Convert post_id to integer
	postID, err := strconv.Atoi(req.PostID)
	if err != nil {
		http.Error(w, `{"success": false, "message": "Invalid post_id"}`, http.StatusBadRequest)
		return
	}

	// Check the current reaction type for the post and user
	var currentReaction string
	err = database.DB.QueryRow(
		"SELECT reaction_type FROM Reactions WHERE post_id = ? AND user_id = ?",
		postID, userID,
	).Scan(&currentReaction)

	if err != nil && err != sql.ErrNoRows {
		fmt.Println("Error querying current reaction:", err)
		http.Error(w, `{"success": false, "message": "Database error"}`, http.StatusInternalServerError)
		return
	}

	// Update the reaction based on the current reaction
	if currentReaction == "" {
		// No reaction exists, insert a new reaction
		_, err = database.DB.Exec(
			"INSERT INTO Reactions (post_id, user_id, reaction_type) VALUES (?, ?, ?)",
			postID, userID, req.Reaction,
		)
	} else if currentReaction != req.Reaction {
		// User has a different reaction, update the reaction
		_, err = database.DB.Exec(
			"UPDATE Reactions SET reaction_type = ? WHERE post_id = ? AND user_id = ?",
			req.Reaction, postID, userID,
		)
	} else if currentReaction == req.Reaction {
		// User has the same reaction, delete the reaction (toggle off)
		_, err = database.DB.Exec(
			"DELETE FROM Reactions WHERE post_id = ? AND user_id = ?",
			postID, userID,
		)
	}

	if err != nil {
		fmt.Println("Error updating reaction in database:", err)
		http.Error(w, `{"success": false, "message": "Database error"}`, http.StatusInternalServerError)
		return
	}

	// Count the likes and dislikes
	var likes, dislikes int
	err = database.DB.QueryRow("SELECT COUNT(*) FROM Reactions WHERE reaction_type = ? AND post_id = ?", "LIKE", postID).Scan(&likes)
	if err != nil {
		fmt.Println("Error counting likes:", err)
		http.Error(w, `{"success": false, "message": "Database error"}`, http.StatusInternalServerError)
		return
	}

	err = database.DB.QueryRow("SELECT COUNT(*) FROM Reactions WHERE reaction_type = ? AND post_id = ?", "DISLIKE", postID).Scan(&dislikes)
	if err != nil {
		fmt.Println("Error counting dislikes:", err)
		http.Error(w, `{"success": false, "message": "Database error"}`, http.StatusInternalServerError)
		return
	}

	// Return a success response with the counts
	response := ReactionResponse{
		Success:  true,
		Message:  "Reaction updated successfully",
		Likes:    likes,
		Dislikes: dislikes,
	}
	json.NewEncoder(w).Encode(response)
}
package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"
	"strings"

	"real_time_forum/database"
	"real_time_forum/models"
)

func CommentCreationHandler(w http.ResponseWriter, r *http.Request) {
	// Parse request body to get comment data
	var newComment models.Comment
	err := json.NewDecoder(r.Body).Decode(&newComment)
	if err != nil {
		http.Error(w, `{"success": false, "message": "Invalid request body"}`, http.StatusBadRequest)
		return
	}

	// Get the user session
	session, err := store.Get(r, "user-session")
	if err != nil {
		fmt.Println(err)
		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}
	userId, ok := session.Values["user_id"].(int)
	if !ok {
		http.Error(w, `{"success": false, "message": "User not authenticated"}`, http.StatusUnauthorized)
		return
	}

	// Trim spaces and validate comment content
	newComment.Content = strings.TrimSpace(newComment.Content)

	if !isValidComment(newComment.Content) {
		http.Error(w, `{"success": false, "message": "Invalid comment"}`, http.StatusBadRequest)
		return
	}

	// Insert the comment into the database
	query := `
		INSERT INTO Comment (user_id, post_id, comment_content)
		VALUES (?, ?, ?)
	`
	result, err := database.DB.Exec(query, userId, newComment.ID, newComment.Content)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Failed to insert comment into database"}`, http.StatusInternalServerError)
		return
	}

	// Get the ID of the newly inserted comment
	commentID, err := result.LastInsertId()
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Failed to retrieve comment ID"}`, http.StatusInternalServerError)
		return
	}

	// Query the inserted comment from the database
	var insertedComment models.Comment
	query = `
	SELECT 
		c.comment_content, 
		c.comment_date, 
		u.username 
	FROM 
		Comment c
	JOIN 
		Users u 
	ON 
		c.user_id = u.user_id
	WHERE 
		c.comment_id = ?
	`
	err = database.DB.QueryRow(query, commentID).Scan(
		&insertedComment.Content,
		&insertedComment.Creation,
		&insertedComment.Author,
	)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Failed to fetch inserted comment"}`, http.StatusInternalServerError)
		return
	}

	// Calculate time ago for the comment
	insertedComment.TimeAgo_com = timeAgo(insertedComment.Creation)

	// Count the number of comments for the post
	var commentCount int
	query = `
	SELECT 
		COUNT(*) 
	FROM 
		Comment 
	WHERE 
		post_id = ?
	`
	err = database.DB.QueryRow(query, newComment.ID).Scan(&commentCount)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Failed to count comments"}`, http.StatusInternalServerError)
		return
	}

	// Convert the inserted comment and comment count to JSON
	response, err := json.Marshal(map[string]interface{}{
		"success":      true,
		"comment":      insertedComment,
		"commentCount": commentCount,
	})
	if err != nil {
		http.Error(w, `{"success": false, "message": "Failed to encode response"}`, http.StatusInternalServerError)
		return
	}

	// Send the JSON response
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	w.Write(response)
}

// isValidComment checks if the comment is valid
func isValidComment(comment string) bool {
	// Check length
	if len(comment) == 0 || len(comment) > 500 {
		return false
	}

	// Check if it contains at least one alphanumeric character
	match, _ := regexp.MatchString(`[a-zA-Z0-9]`, comment)
	return match
}

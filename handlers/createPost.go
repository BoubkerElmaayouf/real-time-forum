package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"real_time_forum/database"
	"real_time_forum/models"
)

func NewPostHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Parse the request body into the User struct
	var Post models.Post
	err := json.NewDecoder(r.Body).Decode(&Post)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Invalid request body"}`, http.StatusBadRequest)
		return
	}

	categories_json, err := json.Marshal(Post.Categories)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Invalid request body"}`, http.StatusBadRequest)
		return
	}
	categories_jstring := string(categories_json)
	session, err := store.Get(r, "user-session")
	if err != nil {
		fmt.Println(err)
		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}
	userId, ok := session.Values["user_id"].(int)
	if !ok || userId == 0 {
		http.Error(w, "Unauthorized: User not logged in", http.StatusUnauthorized)
		return
	}


	query := `
	INSERT INTO Posts ( user_id,  title, content, categories)
	VALUES (?, ?, ?, ?)
	`
	_, err = database.DB.Exec(query, userId, strings.TrimSpace(Post.Title), strings.TrimSpace(Post.Content), categories_jstring)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Failed to insert user into database"}`, http.StatusInternalServerError)
		return
	}

	response := map[string]interface{}{
		"success": true,
		"message": "Post Created successfully",
	}
	json.NewEncoder(w).Encode(response)
}

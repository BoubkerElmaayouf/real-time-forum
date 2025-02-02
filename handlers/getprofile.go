package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"

	"real_time_forum/database"
	"real_time_forum/models"
)

func GetProfile(w http.ResponseWriter, r *http.Request) {
	// Retrieve the session
	session, err := store.Get(r, "user-session")
	if err != nil {
		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}

	// Check if the user is logged in
	userID, ok := session.Values["user_id"].(int)
	if !ok || userID == 0 {
		http.Error(w, "Unauthorized: User not logged in", http.StatusUnauthorized)
		return
	}

	// Query the database
	var user models.User

	err = database.DB.QueryRow(`
        SELECT email, username, firstname, lastname, age, gender, created_at
        FROM Users 
        WHERE user_id = ?`, userID).Scan(
		&user.Email, &user.Nickname, &user.Firstname, &user.Lastname, &user.Age, &user.Gender, &user.CreatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "User not found", http.StatusNotFound)
		} else {
			log.Printf("Database error: %v", err) // Log the error for debugging
			http.Error(w, "Database error", http.StatusInternalServerError)
		}
		return
	}


	// Write the response as JSON
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(user)
}

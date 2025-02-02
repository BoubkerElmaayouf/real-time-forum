package handlers

import (
	"encoding/json"
	"log"
	"net/http"

	"real_time_forum/database"
)

type User struct {
	Id       int    `json:"id"`       // Exported field
	Online bool `json:"online"`
	Username string `json:"username"` // Exported field
}

func GetUsers(w http.ResponseWriter, r *http.Request) {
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
	rows, err := database.DB.Query(`
SELECT 
    u.user_id,
    u.username
FROM 
    Users u
LEFT JOIN 
    Messages m 
ON 
    (u.user_id = m.sender_id OR u.user_id = m.receiver_id)
    AND (m.sender_id = ? OR m.receiver_id = ?)

WHERE 
    u.user_id != ?
GROUP BY 
    u.user_id, u.username
ORDER BY 
    CASE 
        WHEN MAX(m.sent_at) IS NOT NULL THEN 1 
        ELSE 2 
    END,
    MAX(m.sent_at) DESC,
    u.username ASC;
    `, userID , userID , userID)
	if err != nil {
		log.Printf("Database error: %v", err) // Log the error for debugging
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}
	defer rows.Close() // Ensure rows are closed after use

	var users []User
	for rows.Next() {
		var user User
		err = rows.Scan(&user.Id, &user.Username)
		if err != nil {
			log.Printf("Database error: %v", err) // Log the error for debugging
			http.Error(w, "Database error", http.StatusInternalServerError)
			return
		}

		_, ok := NC.GetConnections(user.Id)
		if ok {
			user.Online = true 
		}	
			users = append(users, user)
	}

	// Check for errors after iterating through rows
	if err = rows.Err(); err != nil {
		log.Printf("Database error: %v", err) // Log the error for debugging
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}

	// If no users are found, return an empty array
	if len(users) == 0 {
		users = []User{} // Ensure an empty array is returned, not null
	}

	// Write the response as JSON
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}

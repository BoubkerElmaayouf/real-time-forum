package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"real_time_forum/database"
	"real_time_forum/models"

	"github.com/gorilla/sessions"
	"golang.org/x/crypto/bcrypt"
)

var store = sessions.NewCookieStore([]byte("super-secret-key"))

func init() {
	store.Options = &sessions.Options{
		Path:     "/",
		Domain:   "", // Leave empty when using IP address
		MaxAge:   86400 * 7,
		HttpOnly: true,
		Secure:   false, // Set to false for local development without HTTPS
		SameSite: http.SameSiteLaxMode,
	}
}

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var user models.User
	err := json.NewDecoder(r.Body).Decode(&user)
	if err != nil {
		http.Error(w, `{"success": false, "message": "Invalid request body"}`, http.StatusBadRequest)
		return
	}

	if (user.Nickname == "" && user.Email == "") || user.Password == "" {
		http.Error(w, `{"success": false, "message": "Email or username and password are required"}`, http.StatusBadRequest)
		return
	}

	var storedPassword string
	var userId int
	var query string
	var param string

	// Check if the input is an email (contains '@') or a nickname
	if isValidEmail(user.Nickname) {
		query = "SELECT user_id, password, username FROM Users WHERE email = ?"
		param = user.Nickname
	} else {
		query = "SELECT user_id, password, username FROM Users WHERE username = ?"
		param = user.Nickname
	}

	err = database.DB.QueryRow(query, param).Scan(&userId, &storedPassword, &user.Nickname)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, `{"success": false, "message": "Invalid username/email or password"}`, http.StatusUnauthorized)
		} else {
			http.Error(w, `{"success": false, "message": "Database query failed"}`, http.StatusInternalServerError)
		}
		return
	}

	// Compare the provided password with the stored hashed password
	err = bcrypt.CompareHashAndPassword([]byte(storedPassword), []byte(user.Password))
	if err != nil {
		http.Error(w, `{"success": false, "message": "Invalid username/email or password"}`, http.StatusUnauthorized)
		return
	}

	session, err := store.Get(r, "user-session")
	if err != nil {
		http.Error(w, "Failed to retrieve session", http.StatusInternalServerError)
		return
	}

	// Add data to the session
	session.Values["username"] = user.Nickname
	session.Values["user_id"] = userId
	session.Values["authenticated"] = true

	// Save the session
	err = session.Save(r, w)
	if err != nil {
		http.Error(w, "Failed to save session", http.StatusInternalServerError)
		return
	}

	// Return a success response
	response := map[string]interface{}{
		"success": true,
		"message": "Login successful",
	}
	json.NewEncoder(w).Encode(response)
}

package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"
	"strings"

	"real_time_forum/database"
	"real_time_forum/models"

	"golang.org/x/crypto/bcrypt"
)

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var user models.User
	err := json.NewDecoder(r.Body).Decode(&user)
	if err != nil {
		http.Error(w, `{"success": false, "message": "Invalid request body"}`, http.StatusBadRequest)
		return
	}

	// Validate the data
	if user.Email == "" {
		http.Error(w, `{"success": false, "message": "Email is required"}`, http.StatusBadRequest)
		return
	}
	if !isValidEmail(user.Email) {
		http.Error(w, `{"success": false, "message": "Invalid email format"}`, http.StatusBadRequest)
		return
	}

	if user.Nickname == "" {
		http.Error(w, `{"success": false, "message": "Nickname is required"}`, http.StatusBadRequest)
		return
	}
	if len(user.Nickname) < 3 || len(user.Nickname) > 20 {
		http.Error(w, `{"success": false, "message": "Nickname must be between 3 and 20 characters"}`, http.StatusBadRequest)
		return
	}

	if user.Firstname == "" {
		http.Error(w, `{"success": false, "message": "First name is required"}`, http.StatusBadRequest)
		return
	}
	if len(user.Firstname) < 2 || len(user.Firstname) > 50 {
		http.Error(w, `{"success": false, "message": "First name must be between 2 and 50 characters"}`, http.StatusBadRequest)
		return
	}

	if user.Lastname == "" {
		http.Error(w, `{"success": false, "message": "Last name is required"}`, http.StatusBadRequest)
		return
	}
	if len(user.Lastname) < 2 || len(user.Lastname) > 50 {
		http.Error(w, `{"success": false, "message": "Last name must be between 2 and 50 characters"}`, http.StatusBadRequest)
		return
	}

	if user.Gender == "" {
		http.Error(w, `{"success": false, "message": "Gender is required"}`, http.StatusBadRequest)
		return
	}
	if user.Gender != "male" && user.Gender != "female" {
		http.Error(w, `{"success": false, "message": "Gender must be either 'male', 'female'"}`, http.StatusBadRequest)
		return
	}

	if user.Age == 0 {
		http.Error(w, `{"success": false, "message": "Age is required"}`, http.StatusBadRequest)
		return
	}
	if user.Age < 13 || user.Age > 120 {
		http.Error(w, `{"success": false, "message": "Age must be between 13 and 120"}`, http.StatusBadRequest)
		return
	}

	if user.Password == "" {
		http.Error(w, `{"success": false, "message": "Password is required"}`, http.StatusBadRequest)
		return
	}
	if len(user.Password) < 8 {
		http.Error(w, `{"success": false, "message": "Password must be at least 8 characters long"}`, http.StatusBadRequest)
		return
	}
	if !isValidPassword(user.Password) {
		http.Error(w, `{"success": false, "message": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"}`, http.StatusBadRequest)
		return
	}

	if user.ConfirmPassword == "" {
		http.Error(w, `{"success": false, "message": "Confirm password is required"}`, http.StatusBadRequest)
		return
	}
	if user.Password != user.ConfirmPassword {
		http.Error(w, `{"success": false, "message": "Passwords do not match"}`, http.StatusBadRequest)
		return
	}

	// Hash the password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, `{"success": false, "message": "Password hashing failed"}`, http.StatusInternalServerError)
		return
	}

	// Check if the email or nickname already exists
	var exists bool
	err = database.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE email = ? OR username = ?)", user.Email, user.Nickname).Scan(&exists)
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Database query failed"}`, http.StatusInternalServerError)
		return
	}
	if exists {
		http.Error(w, `{"success": false, "message": "Email or nickname already exists"}`, http.StatusConflict)
		return
	}

	// Insert the user into the database with hashed password
	query := `
		INSERT INTO users (username, email, firstname, lastname, gender, age, password)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`
	_, err = database.DB.Exec(query, strings.TrimSpace(user.Nickname), strings.TrimSpace(user.Email), strings.TrimSpace(user.Firstname), strings.TrimSpace(user.Lastname), strings.TrimSpace(user.Gender), user.Age, string(hashedPassword))
	if err != nil {
		fmt.Println(err)
		http.Error(w, `{"success": false, "message": "Failed to insert user into database"}`, http.StatusInternalServerError)
		return
	}

	// Return a success response
	response := map[string]interface{}{
		"success": true,
		"message": "Registration successful",
	}
	json.NewEncoder(w).Encode(response)
}

// isValidEmail checks if the email is in a valid format
func isValidEmail(email string) bool {
	emailRegex := `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`
	return regexp.MustCompile(emailRegex).MatchString(email)
}

// isValidPassword checks if the password meets the complexity requirements
func isValidPassword(password string) bool {
	var (
		hasUpper   = regexp.MustCompile(`[A-Z]`).MatchString(password)
		hasLower   = regexp.MustCompile(`[a-z]`).MatchString(password)
		hasNumber  = regexp.MustCompile(`[0-9]`).MatchString(password)
		hasSpecial = regexp.MustCompile(`[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]`).MatchString(password)
	)
	return hasUpper && hasLower && hasNumber && hasSpecial
}

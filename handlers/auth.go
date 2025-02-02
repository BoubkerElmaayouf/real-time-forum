package handlers

import (
	"encoding/json"
	"net/http"
)

func CheckAuthHandler(w http.ResponseWriter, r *http.Request) {
	// Retrieve the session

	session, err := store.Get(r, "user-session")
	if err != nil {

		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}

	// Check if the user is logged in
	username, ok := session.Values["username"].(string)
	if !ok || username == "" {
		// User is not authenticated
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]bool{"authenticated": false})
		return
	}

	// User is authenticated
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]bool{"authenticated": true})
}
